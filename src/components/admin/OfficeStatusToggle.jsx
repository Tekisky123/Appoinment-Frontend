import React, { useState } from 'react';
import { Power, Clock } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { ConfirmationModal } from '../common/ConfirmationModal';

export const OfficeStatusToggle = () => {
  const { isOnline, officeSettings, toggleOfficeStatus, isActionLoading } = useQueue();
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-semibold border ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-600' : 'bg-rose-600'}`}
              />
              {isOnline ? t('officeOnline') : t('officeOffline')}
            </span>

            <span dir="ltr" className="text-xs text-slate-500 flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {officeSettings.openingTime} – {officeSettings.closingTime}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            {isOnline ? t('acceptingAppointments') : t('notAcceptingAppointments')}
          </h2>
          <p className="text-xs text-slate-500">
            {isOnline ? t('officeOnlineDesc') : t('officeOfflineDesc')}
          </p>
        </div>

        <button
          type="button"
          disabled={isActionLoading}
          onClick={handleToggleClick}
          className={`w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex-shrink-0 border ${
            isOnline
              ? 'bg-white hover:bg-rose-50 text-rose-700 border-rose-300'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>
            {isOnline ? t('pauseRegistrationsBtn') : t('resumeRegistrationsBtn')}
          </span>
        </button>
      </div>

      <ConfirmationModal
        isOpen={showConfirmModal}
        title={targetStatus ? t('confirmGoOnlineTitle') : t('confirmGoOfflineTitle')}
        message={targetStatus ? t('confirmGoOnlineMsg') : t('confirmGoOfflineMsg')}
        confirmText={targetStatus ? t('goOnlineBtn') : t('goOfflineBtn')}
        cancelText={t('cancelBtn')}
        type={targetStatus ? 'success' : 'danger'}
        onConfirm={handleConfirmChange}
        onCancel={() => setShowConfirmModal(false)}
      />
    </>
  );
};
