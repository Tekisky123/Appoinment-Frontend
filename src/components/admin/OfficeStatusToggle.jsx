import React, { useState, useEffect } from 'react';
import { Power, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { ConfirmationModal } from '../common/ConfirmationModal';
import { getLiveTimeString } from '../../utils/timeUtils';

export const OfficeStatusToggle = () => {
  const { isOnline, toggleOfficeStatus, isActionLoading } = useQueue();
  const { t } = useLanguage();
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [targetStatus, setTargetStatus] = useState(false);
  const [liveTime, setLiveTime] = useState(getLiveTimeString());

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveTime(getLiveTimeString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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
      <div className="w-full space-y-3">
        {/* Top Meta Bar */}
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
              {t('officeControls')}
            </span>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 text-slate-900 font-mono text-xs font-semibold border border-slate-300 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
              <span>{liveTime} (IST)</span>
            </div>
          </div>
          <span
            className={`text-xs font-bold px-2.5 py-1 rounded inline-flex items-center gap-1.5 border ${
              isOnline
                ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                : 'bg-red-50 text-red-900 border-red-300'
            }`}
          >
            {isOnline ? (
              <CheckCircle className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <XCircle className="w-3.5 h-3.5 text-red-700" aria-hidden="true" />
            )}
            <span>{isOnline ? t('officeOnline') : t('officeOffline')}</span>
          </span>
        </div>

        {/* Crisp Flat Government Control Banner */}
        <div
          className={`w-full rounded border bg-white p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            isOnline ? 'border-slate-300 border-l-4 border-l-emerald-700' : 'border-slate-300 border-l-4 border-l-red-700'
          }`}
        >
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`p-2.5 rounded border flex-shrink-0 ${
                isOnline
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <Power className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                {isOnline ? 'STATUS: ACCEPTING REGISTRATIONS' : 'STATUS: REGISTRATION PAUSED'}
              </div>
              <div className="text-base sm:text-lg font-bold text-slate-900 font-devanagari mt-0.5">
                {isOnline ? t('acceptingAppointments') : t('notAcceptingAppointments')}
              </div>
              <p className="text-xs sm:text-sm text-slate-700 mt-0.5 leading-snug">
                {isOnline
                  ? 'Public QR Form is active. Citizens can register their tokens in real-time.'
                  : 'Public QR Form shows unavailable screen. New appointment submissions are blocked.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleClick}
            disabled={isActionLoading}
            className={`w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded text-sm font-bold text-white transition-colors flex items-center justify-center gap-2 flex-shrink-0 cursor-pointer disabled:opacity-50 ${
              isOnline
                ? 'bg-red-700 hover:bg-red-800'
                : 'bg-emerald-700 hover:bg-emerald-800'
            }`}
          >
            <Power className="w-4 h-4" aria-hidden="true" />
            <span>{isOnline ? 'नोंदणी बंद करा (Pause / Go Offline)' : 'नोंदणी सुरू करा (Activate / Go Online)'}</span>
          </button>
        </div>
      </div>

      {/* Confirmation Dialog */}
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
