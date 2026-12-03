import React from 'react';
import { BellRing, Volume2, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const PermissionGateModal = ({
  isOpen,
  notifPermission,
  soundReady,
  isRequesting,
  onRequestPermissions,
  errorMessage = ''
}) => {
  const { t, isRtl } = useLanguage();

  if (!isOpen) return null;

  const isDenied = notifPermission === 'denied';
  const isUnsupported = notifPermission === 'unsupported';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-[2px]"
    >
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white rounded-xl max-w-md w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-2xl"
      >
        <div className="px-4 sm:px-5 py-4 bg-gov-900 text-white flex items-center gap-3 sticky top-0 z-10">
          <div className="p-2 rounded-lg bg-white/10 text-amber-300 flex-shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold leading-snug">
              {t('permModalTitle')}
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              {t('permModalSubtitle')}
            </p>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-sm">
          <p className="text-slate-700 leading-relaxed">
            {t('permModalBody')}
          </p>

          {/* Status Checklist */}
          <div className="space-y-2.5 rounded-lg bg-slate-50 p-3.5 border border-slate-200 text-xs sm:text-sm">
            {!isUnsupported && (
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-slate-700">
                  {t('permNotifLabel')}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold flex-shrink-0 ${
                    notifPermission === 'granted'
                      ? 'text-emerald-700'
                      : isDenied
                      ? 'text-rose-700'
                      : 'text-amber-700'
                  }`}
                >
                  {notifPermission === 'granted' && <CheckCircle2 className="w-4 h-4" />}
                  {notifPermission === 'granted'
                    ? t('permGranted')
                    : isDenied
                    ? t('permBlocked')
                    : t('permPending')}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-slate-700">
                {t('permSoundLabel')}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-semibold flex-shrink-0 ${
                  soundReady ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {soundReady && <CheckCircle2 className="w-4 h-4" />}
                {soundReady ? t('permGranted') : t('permPending')}
              </span>
            </div>
          </div>

          {(isDenied || errorMessage) && (
            <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-900 space-y-1.5">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 flex-shrink-0 text-rose-700" />
                <span>
                  {isDenied ? t('permBlockedTitle') : t('permModalTitle')}
                </span>
              </p>
              <p className="leading-relaxed">
                {isDenied ? t('permBlockedSteps') : errorMessage}
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={isRequesting}
            onClick={onRequestPermissions}
            className="w-full min-h-[48px] py-3 px-4 rounded-lg bg-gov-900 hover:bg-gov-800 active:bg-gov-950 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {isDenied ? (
              <>
                <RefreshCw className={`w-4 h-4 ${isRequesting ? 'animate-spin' : ''}`} />
                <span>{t('permRecheckBtn')}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>{isRequesting ? '...' : t('permAllowBtn')}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
