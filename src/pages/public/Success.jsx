import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, AlertCircle, ArrowLeft, Printer, Zap, CalendarClock, XCircle } from 'lucide-react';
import { PublicGovHeader } from '../../components/common/GovHeader';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDateTime, getAppointmentDisplayTime } from '../../utils/timeUtils';
import { socket, appointmentService } from '../../api';

export const Success = () => {
  const { officeCode } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { activeQueue, history, completeAppointment, slotDuration } = useQueue();
  const { t, language } = useLanguage();

  const appointmentId = searchParams.get('id') || location.state?.appointment?.id;
  const [fetchedApp, setFetchedApp] = useState(null);

  useEffect(() => {
    if (appointmentId) {
      socket.emit('subscribe:appointment', { appointmentId });

      const handlePositionUpdate = (update) => {
        if (update && (update.appointmentId === appointmentId || update.id === appointmentId)) {
          setFetchedApp((prev) => ({
            ...prev,
            currentQueuePosition: update.queuePosition,
            queuePosition: update.queuePosition,
            estimatedStartTime: update.estimatedStartTime,
            estimatedEndTime: update.estimatedEndTime,
            status: update.status || prev?.status
          }));
        }
      };

      const handleRescheduled = (update) => {
        if (update && (update.appointmentId === appointmentId || update.id === appointmentId)) {
          setFetchedApp((prev) => ({
            ...prev,
            status: 'RESCHEDULED',
            rescheduledToDate: update.rescheduledToDate,
            rescheduleMessage: update.rescheduleMessage,
            queuePosition: null,
            currentQueuePosition: null
          }));
        }
      };

      socket.on('appointment:positionUpdated', handlePositionUpdate);
      socket.on('appointment:timeUpdated', handlePositionUpdate);
      socket.on('appointment:rescheduled', handleRescheduled);

      appointmentService.getPublicAppointmentStatus(appointmentId)
        .then((res) => {
          if (res && res.success) {
            setFetchedApp(res);
          }
        })
        .catch(() => {});

      return () => {
        socket.off('appointment:positionUpdated', handlePositionUpdate);
        socket.off('appointment:timeUpdated', handlePositionUpdate);
        socket.off('appointment:rescheduled', handleRescheduled);
      };
    }
  }, [appointmentId]);

  const liveAppointment =
    activeQueue.find((item) => item.id === appointmentId || item.appointmentId === appointmentId) ||
    history.find((item) => item.id === appointmentId || item.appointmentId === appointmentId) ||
    fetchedApp ||
    location.state?.appointment ||
    (activeQueue.length > 0 ? activeQueue[activeQueue.length - 1] : null);

  const isCompleted = liveAppointment?.status === 'COMPLETED';
  const isRejected = liveAppointment?.status === 'REJECTED';
  const isRescheduled = liveAppointment?.status === 'RESCHEDULED';

  const handleSimulateAdvance = () => {
    if (activeQueue.length > 0) {
      const first = activeQueue[0];
      completeAppointment(first.id);
    }
  };

  if (!liveAppointment) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col justify-between">
        <PublicGovHeader />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-md border border-slate-300 text-center space-y-4 max-w-sm w-full">
            <p className="text-base font-bold text-slate-900 font-devanagari">नोंदणी तपशील सापडले नाहीत.</p>
            <button
              type="button"
              onClick={() => navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}`)}
              className="w-full min-h-[48px] py-3 bg-slate-900 hover:bg-slate-800 text-white rounded text-sm font-bold cursor-pointer"
            >
              नवीन टोकन नोंदणी करा
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between pb-safe">
      <ToastNotification />
      <PublicGovHeader />

      {/* Center Official Token Receipt */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 py-4 sm:p-6">
        <div className="bg-white rounded-md border border-slate-300 overflow-hidden">
          {/* Status Header Banner */}
          {isRescheduled ? (
            <div className="p-4 sm:p-6 bg-amber-50 border-b-2 border-amber-500 text-center space-y-3">
              <div className="inline-flex items-center gap-2 bg-white border border-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded uppercase tracking-wide">
                <CalendarClock className="w-4 h-4 text-amber-800" aria-hidden="true" />
                <span>भेट उद्यासाठी पुनर्नियोजित (Appointment Rescheduled)</span>
              </div>

              <h1 className="text-lg sm:text-2xl font-bold text-slate-900 font-devanagari">
                आज आपली भेट होऊ शकली नाही
              </h1>

              <div className="max-w-xl mx-auto bg-white p-4 rounded border border-amber-300 space-y-2 text-left">
                <p className="text-sm font-bold text-slate-900 font-devanagari leading-relaxed">
                  "आज आपली भेट होऊ शकली नाही. कृपया उद्या भेटण्यासाठी यावे. धन्यवाद."
                </p>
                <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                  "Your appointment could not be completed today. Kindly visit tomorrow. Thank you."
                </p>

                <div className="mt-2 pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-bold text-slate-800">पुढील भेटीची तारीख (New Visit Date):</span>
                  <span className="font-bold text-amber-900 bg-amber-50 px-2.5 py-1 rounded border border-amber-300 font-mono">
                    {liveAppointment.rescheduledToDate || 'उद्या (Tomorrow)'}
                  </span>
                </div>

                {liveAppointment.rescheduleMessage && (
                  <div className="pt-2 border-t border-slate-200 text-xs sm:text-sm text-slate-800">
                    <span className="font-bold">कार्यालयाचा निरोप: </span>
                    <span>"{liveAppointment.rescheduleMessage}"</span>
                  </div>
                )}
              </div>
            </div>
          ) : isCompleted ? (
            <div className="p-4 sm:p-6 bg-emerald-50 border-b-2 border-emerald-700 text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-white border border-emerald-400 text-emerald-900 text-xs font-bold px-3 py-1 rounded">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>भेट पूर्ण झाली (Appointment Completed)</span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 font-devanagari">
                आपली भेट यशस्वीरित्या पूर्ण झाली आहे.
              </h1>
            </div>
          ) : isRejected ? (
            <div className="p-4 sm:p-6 bg-red-50 border-b-2 border-red-700 text-center space-y-2">
              <div className="inline-flex items-center gap-1.5 bg-white border border-red-400 text-red-900 text-xs font-bold px-3 py-1 rounded">
                <XCircle className="w-4 h-4 text-red-700" aria-hidden="true" />
                <span>अर्ज नाकारण्यात आला (Appointment Rejected)</span>
              </div>
              {liveAppointment.rejectionReason && (
                <p className="text-sm font-medium text-red-900">
                  कारण: {liveAppointment.rejectionReason}
                </p>
              )}
            </div>
          ) : (
            <div className="p-4 sm:p-6 bg-emerald-50 border-b-2 border-emerald-700 text-center space-y-2">
              <div className="inline-flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wide bg-white border border-emerald-300 px-3 py-1 rounded">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>अधिकृत टोकन पावती (Official Token Receipt)</span>
              </div>

              <h1 className="text-lg sm:text-2xl font-bold text-slate-900 font-devanagari">
                {t('successTitle')}
              </h1>

              <div className="max-w-lg mx-auto bg-white p-3 rounded border border-emerald-200 space-y-1">
                <p className="text-xs sm:text-sm font-bold text-slate-900 font-devanagari leading-snug">
                  "{t('successMarathiMsg')}"
                </p>
                <p className="text-xs font-medium text-slate-700 leading-snug">
                  "{t('successEnglishMsg')}"
                </p>
              </div>
            </div>
          )}

          {/* Receipt Body */}
          <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Left Column: Token Badge & Live Time */}
            <div className="md:col-span-5 space-y-3">
              <div className="bg-slate-900 text-white rounded-md p-4 sm:p-5 border border-slate-800 text-center">
                <div className="flex justify-between items-center text-xs font-bold text-amber-300 uppercase tracking-wider pb-3 border-b border-slate-700">
                  <span>{t('appointmentIdLabel')}</span>
                  <span className="font-mono bg-slate-800 border border-slate-600 px-2.5 py-0.5 rounded text-white text-xs select-all">
                    {liveAppointment.id || liveAppointment.appointmentId}
                  </span>
                </div>

                {!isRescheduled && !isCompleted && !isRejected && (
                  <div className="my-4">
                    <span className="text-xs text-slate-200 font-medium block">
                      {t('liveQueuePositionLabel')}
                    </span>
                    <div className="text-5xl font-black text-amber-400 font-mono tracking-tight my-1.5 tabular-nums">
                      #{liveAppointment.queuePosition || 1}
                    </div>
                    <span className="text-xs text-emerald-300 font-bold inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
                      <span>Live FIFO Queue</span>
                    </span>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-slate-700 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-slate-200 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
                    <span>{t('estimatedTimeRange')}:</span>
                  </span>
                  <span className="font-bold text-amber-300 text-sm sm:text-base tabular-nums">
                    {getAppointmentDisplayTime(liveAppointment, slotDuration)}
                  </span>
                </div>
              </div>

              {!isRescheduled && !isCompleted && !isRejected && (
                <button
                  type="button"
                  onClick={handleSimulateAdvance}
                  className="w-full min-h-[44px] py-2.5 px-3 rounded bg-white hover:bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer border border-slate-400"
                  title="Test real-time queue position recalculation"
                >
                  <Zap className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  <span>रांग पुढे ढकलून तपासा (Simulate Admin Action)</span>
                </button>
              )}
            </div>

            {/* Right Column: Structured Receipt Details */}
            <div className="md:col-span-7 space-y-4">
              <div className="bg-white rounded border border-slate-300 divide-y divide-slate-200 text-xs sm:text-sm">
                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium">{t('applicantName')}:</span>
                  <span className="font-bold text-slate-900 text-right font-devanagari">
                    {liveAppointment.applicantName}
                  </span>
                </div>

                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium">{t('mobileNumber')}:</span>
                  <span className="font-semibold text-slate-900 font-mono">
                    {liveAppointment.mobileNumber}
                  </span>
                </div>

                {liveAppointment.schoolName && (
                  <div className="flex justify-between gap-3 px-4 py-2.5">
                    <span className="text-slate-700 font-medium">{language === 'mr' ? 'शाळेचे नाव:' : 'School Name:'}</span>
                    <span className="font-semibold text-slate-900 text-right font-devanagari">
                      {liveAppointment.schoolName}
                    </span>
                  </div>
                )}

                {liveAppointment.designation && (
                  <div className="flex justify-between gap-3 px-4 py-2.5">
                    <span className="text-slate-700 font-medium">{language === 'mr' ? 'पद / हुद्दा:' : 'Designation:'}</span>
                    <span className="font-semibold text-slate-900 text-right font-devanagari">
                      {liveAppointment.designation}
                    </span>
                  </div>
                )}

                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium flex-shrink-0">{t('reasonPurpose')}:</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {liveAppointment.reason}
                  </span>
                </div>

                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium flex-shrink-0">{t('sourceLocation')}:</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {liveAppointment.location}
                  </span>
                </div>

                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium flex-shrink-0">{t('submissionTime')}:</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {formatDateTime(liveAppointment.submittedAt, language)}
                  </span>
                </div>
              </div>

              {/* Important Notice */}
              <div className="p-3.5 bg-amber-50 rounded border border-amber-300 text-xs sm:text-sm text-slate-900 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>महत्त्वाची सूचना (Important Notice)</span>
                </div>
                <p className="leading-relaxed">{t('livePositionNotice')}</p>
                <p className="font-semibold text-slate-900">{t('keepPageOpenTip')}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="sm:flex-1 min-h-[48px] py-3 px-4 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-900 text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>टोकन पावती प्रिंट करा (Print Token)</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}`)}
                  className="min-h-[48px] py-3 px-5 rounded bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>नवीन टोकन (Register Another)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-700 py-4 px-3 border-t border-slate-300 bg-white">
        जिल्हा परिषद नांदेड | टोकन क्रमांक प्रत्यक्ष पडताळणीसाठी सोबत बाळगा
      </footer>
    </div>
  );
};
