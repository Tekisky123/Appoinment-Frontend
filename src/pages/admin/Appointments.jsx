import React, { useState, useEffect } from 'react';
import { Users } from 'lucide-react';
import { AppointmentCard } from '../../components/admin/AppointmentCard';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { RescheduleModal } from '../../components/common/RescheduleModal';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { getLiveTimeString, getLiveDateString } from '../../utils/timeUtils';

export const Appointments = () => {
  const {
    activeQueue,
    completeAppointment,
    rejectAppointment,
    rescheduleAppointment,
    extendAppointmentTime,
    slotDuration,
    isActionLoading
  } = useQueue();
  const { t, language } = useLanguage();

  const [currentLiveTime, setCurrentLiveTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentLiveTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const [completeTarget, setCompleteTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);

  const handleExtendTimeClick = async (appointment) => {
    if (isActionLoading || !appointment) return;
    await extendAppointmentTime(appointment.id, 5);
  };

  const handleCompleteClick = (appointment) => {
    if (isActionLoading) return;
    setCompleteTarget(appointment);
  };

  const handleConfirmComplete = async () => {
    if (completeTarget && !isActionLoading) {
      await completeAppointment(completeTarget.id);
      setCompleteTarget(null);
    }
  };

  const handleRejectClick = (appointment) => {
    if (isActionLoading) return;
    setRejectTarget(appointment);
  };

  const handleConfirmReject = async (reason) => {
    if (rejectTarget && !isActionLoading) {
      await rejectAppointment(rejectTarget.id, reason);
      setRejectTarget(null);
    }
  };

  const handleRescheduleClick = (appointment) => {
    if (isActionLoading) return;
    setRescheduleTarget(appointment);
  };

  const handleConfirmReschedule = async ({ rescheduledToDate, rescheduleMessage }) => {
    if (rescheduleTarget && !isActionLoading) {
      await rescheduleAppointment(rescheduleTarget.id, rescheduledToDate, rescheduleMessage);
      setRescheduleTarget(null);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Banner */}
      <div className="bg-white p-4 rounded-md border border-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="text-base sm:text-xl font-bold text-slate-900 font-devanagari border-l-4 border-amber-600 pl-2.5">
              {t('activeQueueCount')}
            </h2>
            <span className="bg-slate-900 text-white text-xs font-bold px-2.5 py-0.5 rounded tabular-nums">
              {activeQueue.length} Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 mt-1">
            FIFO क्रमवारी: सर्वात आधी आलेला अर्जदार सर्वात वर (First-In, First-Out Queue)
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto flex-wrap">
          {/* Live Real-Time Current Time Clock (IST) */}
          <div className="bg-slate-50 border border-slate-300 px-3 py-1.5 rounded flex items-center gap-2">
            <div>
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block">
                {getLiveDateString(currentLiveTime, language)} (IST)
              </span>
              <span className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                {getLiveTimeString(currentLiveTime)}
              </span>
            </div>
          </div>

          <div className="bg-slate-50 px-3 py-1.5 rounded border border-slate-300 text-left sm:text-right">
            <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wide block">
              Slot Duration
            </span>
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {slotDuration} Min / Citizen
            </span>
          </div>
        </div>
      </div>

      {/* Queue Grid */}
      {activeQueue.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {activeQueue.map((appointment, index) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              isFirst={index === 0}
              slotDuration={slotDuration}
              onComplete={handleCompleteClick}
              onReject={handleRejectClick}
              onReschedule={handleRescheduleClick}
              onExtendTime={handleExtendTimeClick}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-md border border-slate-300 p-8 sm:p-10 text-center text-slate-700 space-y-3">
          <div className="w-12 h-12 rounded bg-slate-100 border border-slate-300 text-slate-700 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              {t('noActiveAppointments')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-md mx-auto">
              नागरिक QR कोड स्कॅन करून नवीन टोकन घेताच येथे FIFO क्रमाने दिसतील.
            </p>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={!!completeTarget}
        title={t('confirmCompleteTitle')}
        message={`आपण अर्जदार "${completeTarget?.applicantName}" (टोकन #${completeTarget?.queuePosition}) ची भेट यशस्वीरित्या पूर्ण झाली म्हणून नोंदवू इच्छिता काय?`}
        confirmText="होय, पूर्ण करा (Complete)"
        cancelText={t('cancelBtn')}
        type="success"
        onConfirm={handleConfirmComplete}
        onCancel={() => setCompleteTarget(null)}
      />

      <ConfirmationModal
        isOpen={!!rejectTarget}
        title={t('rejectModalTitle')}
        message={`आपण अर्जदार "${rejectTarget?.applicantName}" (टोकन #${rejectTarget?.queuePosition}) चा अर्ज नाकारू इच्छिता काय?`}
        confirmText={t('confirmRejectBtn')}
        cancelText={t('cancelBtn')}
        type="danger"
        showInput={true}
        inputLabel={t('rejectReasonPrompt')}
        inputPlaceholder="उदा. विषय ग्रामपंचायत / पंचायत समिती अखत्यारीतील आहे. अपूर्ण कागदपत्रे."
        onConfirm={handleConfirmReject}
        onCancel={() => setRejectTarget(null)}
      />

      <RescheduleModal
        isOpen={!!rescheduleTarget}
        appointment={rescheduleTarget}
        isLoading={isActionLoading}
        onConfirm={handleConfirmReschedule}
        onCancel={() => setRescheduleTarget(null)}
      />
    </div>
  );
};
