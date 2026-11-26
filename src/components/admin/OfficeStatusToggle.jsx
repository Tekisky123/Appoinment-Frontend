import React, { useState } from 'react';
import { Power, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { ConfirmationModal } from '../common/ConfirmationModal';

export const OfficeStatusToggle = () => {
  const { isOnline, toggleOfficeStatus, isActionLoading } = useQueue();
  const { t } = useLanguage();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [targetStatus, setTargetStatus] = useState(false);

  const handleToggleClick = () => {
    if (isActionLoading) return;
    setTargetStatus(!isOnline);
    setShowConfirmModal(true);
  };

  const handleConfirmChange = () => {
    toggleOfficeStatus(targetStatus);
    setShowConfirmModal(false);
  };

  return (
    <>
      <div className="w-full">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            {t('officeControls')}
          </span>
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 ${
              isOnline
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-rose-100 text-rose-800'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-emerald-600 animate-ping' : 'bg-rose-600'
              }`}
            />
            {isOnline ? t('officeOnline') : t('officeOffline')}
          </span>
        </div>

        {/* Large, prominent responsive toggle button */}
        <button
          type="button"
          onClick={handleToggleClick}
          className={`w-full relative overflow-hidden rounded-2xl p-4 sm:p-5 transition-all duration-300 shadow-md active:scale-[0.99] border cursor-pointer ${
            isOnline
              ? 'bg-gradient-to-r from-emerald-600 via-teal-700 to-teal-800 text-white border-emerald-500 hover:from-emerald-700 hover:to-teal-900 shadow-emerald-700/20'
              : 'bg-gradient-to-r from-rose-600 via-red-700 to-red-800 text-white border-rose-500 hover:from-rose-700 hover:to-red-900 shadow-rose-700/20'
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3.5 sm:gap-4">
              <div
                className={`p-3 sm:p-3.5 rounded-2xl shadow-inner flex-shrink-0 ${
                  isOnline ? 'bg-emerald-800/60' : 'bg-rose-800/60'
                }`}
              >
                <Power className="w-6 h-6 sm:w-7 sm:h-7 stroke-[2.5]" />
              </div>
              <div className="text-left">
                <div className="text-[11px] sm:text-xs font-medium text-white/80 uppercase tracking-wider">
                  {isOnline ? 'STATUS: ACCEPTING REGISTRATIONS' : 'STATUS: REGISTRATION PAUSED'}
                </div>
                <div className="text-base sm:text-xl lg:text-2xl font-black tracking-tight font-devanagari mt-0.5">
                  {isOnline ? t('acceptingAppointments') : t('notAcceptingAppointments')}
                </div>
                <div className="text-xs text-white/90 mt-0.5">
                  {isOnline
                    ? 'Public QR Form is active. Citizens can register their tokens in real-time.'
                    : 'Public QR Form shows unavailable screen. New appointment submissions are blocked.'}
                </div>
              </div>
            </div>

            {/* Visual switch knob */}
            <div className="self-end sm:self-center flex items-center gap-2">
              <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider text-white/80">
                Click to {isOnline ? 'Pause' : 'Activate'}
              </span>
              <div
                className={`w-14 sm:w-16 h-8 sm:h-9 rounded-full p-1 transition-all flex items-center ${
                  isOnline ? 'bg-emerald-950/50 justify-end' : 'bg-rose-950/50 justify-start'
                }`}
              >
                <div className="w-6 sm:w-7 h-6 sm:h-7 rounded-full bg-white shadow-md flex items-center justify-center">
                  {isOnline ? (
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-600" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Confirmation Dialog before changing status */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        title={targetStatus ? 'कार्यालय सुरू करा (Turn Online)' : 'कार्यालय बंद करा (Turn Offline)'}
        message={
          targetStatus
            ? 'आपण कार्यालयीन नोंदणी सुरू करू इच्छिता? यामुळे नागरिक QR कोड स्कॅन करून नवीन टोकन नोंदवू शकतील.'
            : 'आपण नवीन टोकन नोंदणी बंद करू इच्छिता? यामुळे नागरिकांना "सध्या साहेब उपलब्ध नाहीत" हा संदेश दिसेल आणि नवीन नोंदणी होणार नाही.'
        }
        confirmText={targetStatus ? 'होय, सुरू करा (Turn Online)' : 'होय, बंद करा (Turn Offline)'}
        cancelText={t('cancelBtn')}
        type={targetStatus ? 'success' : 'danger'}
        onConfirm={handleConfirmChange}
        onCancel={() => setShowConfirmModal(false)}
      />
    </>
  );
};
