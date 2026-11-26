import React, { useState } from 'react';
import { Users, AlertCircle, Sparkles, Plus, Clock, Info } from 'lucide-react';
import { AppointmentCard } from '../../components/admin/AppointmentCard';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const Appointments = () => {
  const { activeQueue, completeAppointment, rejectAppointment, slotDuration, isActionLoading } = useQueue();
  const { t } = useLanguage();

  // State for modals
  const [completeTarget, setCompleteTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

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

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Banner with responsive flex layout */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base sm:text-xl font-bold text-slate-800 font-devanagari">
              {t('activeQueueCount')}
            </h2>
            <span className="bg-gov-900 text-white text-xs sm:text-sm font-black px-2.5 py-0.5 rounded-full">
              {activeQueue.length} Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            FIFO क्रमवारी: सर्वात आधी आलेला अर्जदार सर्वात वर (First-In, First-Out Queue)
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-left sm:text-right">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Slot Duration
            </span>
            <span className="text-xs sm:text-sm font-black text-gov-800">
              {slotDuration} Min / Citizen
            </span>
          </div>
        </div>
      </div>

      {/* Queue Grid: 1 col on mobile, 2 cols on tablet, 3 cols on desktop */}
      {activeQueue.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
          {activeQueue.map((appointment, index) => (
            <AppointmentCard
              key={appointment.id}
              appointment={appointment}
              isFirst={index === 0}
              onComplete={handleCompleteClick}
              onReject={handleRejectClick}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-8 sm:p-12 text-center text-slate-500 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <Users className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-800">
              {t('noActiveAppointments')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-md mx-auto">
              नागरिक QR कोड स्कॅन करून नवीन टोकन घेताच येथे FIFO क्रमाने दिसतील.
            </p>
          </div>
        </div>
      )}

      {/* Complete Confirmation Modal */}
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

      {/* Reject Confirmation Modal with Optional Reason Input */}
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
    </div>
  );
};
