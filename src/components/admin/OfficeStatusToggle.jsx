import React, { useState } from 'react';
import { Power, Clock } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { ConfirmationModal } from '../common/ConfirmationModal';

export const OfficeStatusToggle = () => {
  const { isOnline, officeSettings, toggleOfficeStatus, isActionLoading } = useQueue();
  const { t, language } = useLanguage();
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-600' : 'bg-rose-600'}`} />
              {isOnline ? t('officeOnline') : t('officeOffline')}
            </span>

            <span className="text-xs text-slate-500 flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {officeSettings.openingTime} – {officeSettings.closingTime} IST
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 font-devanagari">
            {isOnline ? t('acceptingAppointments') : t('notAcceptingAppointments')}
          </h2>
          <p className="text-xs text-slate-500">
            {isOnline
              ? language === 'mr'
                ? 'सार्वजनिक QR पोर्टल सुरू आहे. नागरिक थेट टोकन नोंदवू शकतात.'
                : 'Public QR portal is active and accepting citizen token registrations.'
              : language === 'mr'
              ? 'सार्वजनिक QR पोर्टल तात्पुरते बंद आहे. नवीन नोंदणी थांबवली आहे.'
              : 'Public QR portal displays the unavailable notice. New registrations are paused.'}
          </p>
        </div>

        <button
          type="button"
          disabled={isActionLoading}
          onClick={handleToggleClick}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex-shrink-0 border ${
            isOnline
              ? 'bg-white hover:bg-rose-50 text-rose-700 border-rose-300'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>
            {isOnline
              ? language === 'mr'
                ? 'नोंदणी बंद करा'
                : 'Pause Registrations'
              : language === 'mr'
              ? 'नोंदणी सुरू करा'
              : 'Resume Registrations'}
          </span>
        </button>
      </div>

      <ConfirmationModal
        isOpen={showConfirmModal}
        title={
          targetStatus
            ? language === 'mr'
              ? 'कार्यालय नोंदणी सुरू करा'
              : 'Resume Citizen Registrations'
            : language === 'mr'
            ? 'कार्यालय नोंदणी बंद करा'
            : 'Pause Citizen Registrations'
        }
        message={
          targetStatus
            ? language === 'mr'
              ? 'आपण कार्यालयीन नोंदणी सुरू करू इच्छिता? यामुळे नागरिक QR कोड स्कॅन करून नवीन टोकन नोंदवू शकतील.'
              : 'Turning the office ONLINE will allow citizens to submit new appointment requests via the QR portal.'
            : language === 'mr'
            ? 'आपण नवीन टोकन नोंदणी बंद करू इच्छिता? यामुळे नागरिकांना कार्यालय बंद असल्याचा संदेश दिसेल.'
            : 'Turning the office OFFLINE will pause new submissions and show the unavailable notice to citizens.'
        }
        confirmText={
          targetStatus
            ? language === 'mr'
              ? 'होय, सुरू करा'
              : 'Go Online'
            : language === 'mr'
            ? 'होय, बंद करा'
            : 'Go Offline'
        }
        cancelText={t('cancelBtn')}
        type={targetStatus ? 'success' : 'danger'}
        onConfirm={handleConfirmChange}
        onCancel={() => setShowConfirmModal(false)}
      />
    </>
  );
};
