import React, { useEffect, useState } from 'react';
import { useParams, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, User, Hash, MapPin, AlertCircle, ArrowLeft, Printer, RefreshCw, Zap, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ZpLogo } from '../../components/common/ZpLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDateTime, formatTime12h } from '../../utils/timeUtils';
import { socket, appointmentService } from '../../api';

export const Success = () => {
  const { officeCode } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { activeQueue, history, completeAppointment } = useQueue();
  const { t, language } = useLanguage();

  const appointmentId = searchParams.get('id') || location.state?.appointment?.id;
  const [fetchedApp, setFetchedApp] = useState(null);

  // Subscribe to live socket updates for this specific appointment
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
            estimatedEndTime: update.estimatedEndTime
          }));
        }
      };

      socket.on('appointment:positionUpdated', handlePositionUpdate);
      socket.on('appointment:timeUpdated', handlePositionUpdate);

      // Also fetch directly from backend in case state was refreshed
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
      };
    }
  }, [appointmentId]);

  // Fire celebratory confetti on mount
  useEffect(() => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#0f294a', '#10b981', '#f59e0b', '#3b82f6'],
      });
    } catch (e) {
      // ignore
    }
  }, []);

  // Look up live appointment from active queue or backend
  const liveAppointment =
    activeQueue.find((item) => item.id === appointmentId || item.appointmentId === appointmentId) ||
    history.find((item) => item.id === appointmentId || item.appointmentId === appointmentId) ||
    fetchedApp ||
    location.state?.appointment ||
    (activeQueue.length > 0 ? activeQueue[activeQueue.length - 1] : null);

  const isCompleted = liveAppointment?.status === 'COMPLETED';
  const isRejected = liveAppointment?.status === 'REJECTED';

  // Demo helper: simulate queue advancement to demonstrate live position changes
  const handleSimulateAdvance = () => {
    if (activeQueue.length > 0) {
      const first = activeQueue[0];
      completeAppointment(first.id);
    }
  };

  if (!liveAppointment) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl border text-center space-y-3 max-w-sm w-full shadow-sm">
          <p className="text-sm sm:text-base font-semibold text-slate-700">नोंदणी तपशील सापडले नाहीत.</p>
          <button
            onClick={() => navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}`)}
            className="w-full py-3 bg-gov-900 text-white rounded-xl sm:rounded-2xl text-xs sm:text-sm font-bold"
          >
            नवीन टोकन नोंदणी करा
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between antialiased p-4 sm:p-6 lg:p-8 pb-safe">
      <ToastNotification />

      {/* Top Header */}
      <div className="max-w-4xl w-full mx-auto flex items-center justify-between pt-2">
        <div className="flex items-center gap-3">
          <ZpLogo size={44} />
          <div>
            <span className="text-xs sm:text-sm font-black text-gov-900 font-devanagari block leading-none">
              {t('govTitle')}
            </span>
            <span className="text-[10px] sm:text-xs text-amber-700 font-bold">
              {t('ceoOffice')}
            </span>
          </div>
        </div>
        <LanguageSwitcher />
      </div>

      {/* Center Success Receipt: 1-col on mobile, 2-col on md+ */}
      <main className="max-w-4xl w-full mx-auto my-auto py-4">
        <div className="bg-white rounded-3xl p-5 sm:p-7 lg:p-8 border border-slate-200/90 shadow-gov-lg space-y-5">
          {/* Top Success Banner */}
          <div className="text-center space-y-2 pb-2 border-b border-slate-100">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner ring-4 ring-emerald-50">
              <CheckCircle2 className="w-8 h-8 sm:w-10 sm:h-10 stroke-[2.5]" />
            </div>

            <h1 className="text-lg sm:text-2xl font-black text-slate-900 font-devanagari">
              {t('successTitle')}
            </h1>

            {/* Official Confirmation Messages */}
            <div className="max-w-md mx-auto bg-emerald-50/70 p-3 sm:p-3.5 rounded-2xl border border-emerald-100 space-y-1">
              <p className="text-xs sm:text-sm font-bold text-emerald-950 font-devanagari leading-snug">
                "{t('successMarathiMsg')}"
              </p>
              <p className="text-[11px] sm:text-xs font-semibold text-emerald-800 italic leading-snug">
                "{t('successEnglishMsg')}"
              </p>
            </div>
          </div>

          {/* Responsive Split View (Left: Queue Token Badge / Right: Receipt Details) */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Left Column (5 cols on md): Token Display & Live Time */}
            <div className="md:col-span-5 space-y-4">
              <div className="bg-gradient-to-br from-gov-900 to-gov-950 text-white rounded-2xl sm:rounded-3xl p-5 text-center shadow-lg relative overflow-hidden">
                <div className="flex justify-between items-center text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
                  <span>{t('appointmentIdLabel')}</span>
                  <span className="font-mono bg-white/10 px-2.5 py-0.5 rounded-full text-white text-xs">
                    {liveAppointment.id}
                  </span>
                </div>

                <div className="my-3">
                  <span className="text-xs text-slate-300 font-medium block">
                    {t('liveQueuePositionLabel')}
                  </span>
                  <div className="text-5xl sm:text-6xl font-black text-amber-400 font-mono tracking-tight my-1">
                    #{liveAppointment.queuePosition || 1}
                  </div>
                  <span className="text-xs text-emerald-400 font-bold inline-flex items-center gap-1.5 mt-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                    Live FIFO Queue
                  </span>
                </div>

                {/* Estimated Time Range */}
                <div className="mt-4 pt-3 border-t border-gov-800 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-400" />
                    <span>{t('estimatedTimeRange')}:</span>
                  </span>
                  <span className="font-extrabold text-amber-300 text-sm sm:text-base">
                    {liveAppointment.estimatedTimeFormatted || '2:00 PM – 2:20 PM'}
                  </span>
                </div>
              </div>

              {/* Simulation Helper */}
              <button
                type="button"
                onClick={handleSimulateAdvance}
                className="w-full py-2.5 px-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer border border-slate-200"
                title="Test real-time queue position recalculation"
              >
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span>रांग पुढे ढकलून तपासा (Simulate Admin Action)</span>
              </button>
            </div>

            {/* Right Column (7 cols on md): Details Table & Guidelines */}
            <div className="md:col-span-7 space-y-4">
              {/* Receipt Table */}
              <div className="bg-slate-50 rounded-2xl sm:rounded-3xl p-4 sm:p-5 border border-slate-200 space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                  <span className="text-slate-500">{t('applicantName')}:</span>
                  <span className="font-bold text-slate-800 text-right font-devanagari">
                    {liveAppointment.applicantName}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                  <span className="text-slate-500">{t('mobileNumber')}:</span>
                  <span className="font-semibold text-slate-800">
                    {liveAppointment.mobileNumber}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                  <span className="text-slate-500">{t('reasonPurpose')}:</span>
                  <span className="font-semibold text-slate-800 text-right max-w-[220px] sm:max-w-xs truncate">
                    {liveAppointment.reason}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-slate-200/60">
                  <span className="text-slate-500">{t('sourceLocation')}:</span>
                  <span className="font-semibold text-slate-800">
                    {liveAppointment.location}
                  </span>
                </div>

                <div className="flex justify-between py-1.5">
                  <span className="text-slate-500">{t('submissionTime')}:</span>
                  <span className="font-semibold text-slate-800">
                    {formatDateTime(liveAppointment.submittedAt, language)}
                  </span>
                </div>
              </div>

              {/* Dynamic Queue Position Notice */}
              <div className="p-4 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-xs text-amber-950 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-800">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>महत्त्वाची सूचना (Important Notice)</span>
                </div>
                <p className="leading-relaxed">
                  {t('livePositionNotice')}
                </p>
                <p className="font-semibold text-gov-800">
                  ● {t('keepPageOpenTip')}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full sm:flex-1 py-3 px-4 rounded-xl sm:rounded-2xl border border-slate-200 hover:bg-slate-50 active:scale-95 text-slate-700 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <Printer className="w-4 h-4" />
                  <span>टोकन पावती सेव्ह / प्रिंट करा (Print Token)</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}`)}
                  className="w-full sm:w-auto py-3 px-4 rounded-xl sm:rounded-2xl bg-gov-900 hover:bg-gov-950 text-white text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>नवीन टोकन (Register Another)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-[10px] sm:text-xs text-slate-400 py-3">
        जिल्हा परिषद नांदेड • टोकन क्रमांक प्रत्यक्ष पडताळणीसाठी सोबत बाळगा
      </footer>
    </div>
  );
};
