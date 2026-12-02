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
  const { language } = useLanguage();

  if (!isOpen) return null;

  const isDenied = notifPermission === 'denied';
  const isUnsupported = notifPermission === 'unsupported';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-[2px]">
      <div
        role="dialog"
        aria-modal="true"
        className="bg-white rounded-xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-4 bg-gov-900 text-white flex items-center gap-3">
          <div className="p-2 rounded-lg bg-white/10 text-amber-300 flex-shrink-0">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm sm:text-base font-bold font-devanagari">
              {language === 'mr'
                ? 'सूचना व अलर्ट ध्वनी परवानगी अनिवार्य आहे'
                : 'Required: Alert Sound & Notifications'}
            </h3>
            <p className="text-[11px] text-slate-300">
              {language === 'mr'
                ? 'आपला नंबर आल्यावर कळण्यासाठी ही परवानगी आवश्यक आहे'
                : 'Required before continuing so you do not miss your turn'}
            </p>
          </div>
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm">
          <p className="text-slate-600 leading-relaxed">
            {language === 'mr'
              ? 'आपला भेट क्रमांक आल्यावर आपल्या फोनवर अलर्ट ध्वनी (२ मिनिटे) व नोटिफिकेशन येण्यासाठी खालील परवानग्या सक्रिय करा.'
              : 'Enable sound alerts and browser notifications so we can alert you immediately when your turn arrives, even when your screen is locked or browser is minimized.'}
          </p>

          {/* Status Checklist */}
          <div className="space-y-2 rounded-lg bg-slate-50 p-3 border border-slate-200 text-xs">
            {!isUnsupported && (
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-700">
                  {language === 'mr' ? 'ब्राउझर नोटिफिकेशन' : 'Browser Notifications'}
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-semibold ${
                    notifPermission === 'granted'
                      ? 'text-emerald-700'
                      : isDenied
                      ? 'text-rose-700'
                      : 'text-amber-700'
                  }`}
                >
                  {notifPermission === 'granted' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {notifPermission === 'granted'
                    ? language === 'mr'
                      ? 'मंजूर'
                      : 'Allowed'
                    : isDenied
                    ? language === 'mr'
                      ? 'ब्लॉक केलेले'
                      : 'Blocked'
                    : language === 'mr'
                    ? 'प्रलंबित'
                    : 'Required'}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between">
              <span className="font-medium text-slate-700">
                {language === 'mr' ? 'अलर्ट ध्वनी (Audio)' : 'Alert Sound (Audio)'}
              </span>
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  soundReady ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {soundReady && <CheckCircle2 className="w-3.5 h-3.5" />}
                {soundReady
                  ? language === 'mr'
                    ? 'सक्रिय'
                    : 'Ready'
                  : language === 'mr'
                  ? 'प्रलंबित'
                  : 'Required'}
              </span>
            </div>
          </div>

          {(isDenied || errorMessage) && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
              <p className="font-semibold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 flex-shrink-0" />
                <span>
                  {isDenied
                    ? language === 'mr'
                      ? 'नोटिफिकेशन ब्लॉक केलेले आहेत'
                      : 'Notifications are blocked in browser settings'
                    : language === 'mr'
                    ? 'परवानगी आवश्यक आहे'
                    : 'Permission Required'}
                </span>
              </p>
              <p className="leading-relaxed">
                {isDenied
                  ? language === 'mr'
                    ? 'कृपया अ‍ॅड्रेस बारमधील 🔒 किंवा Settings चिन्हावर क्लिक करून Notifications "Allow" करा आणि पुन्हा तपासा.'
                    : 'Tap the Lock / Site Settings icon in your browser address bar, set Notifications to "Allow", then tap Re-check.'
                  : errorMessage}
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={isRequesting}
            onClick={onRequestPermissions}
            className="w-full py-3 px-4 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {isDenied ? (
              <>
                <RefreshCw className={`w-4 h-4 ${isRequesting ? 'animate-spin' : ''}`} />
                <span>{language === 'mr' ? 'परवानगी पुन्हा तपासा' : 'Re-check Permission'}</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>
                  {isRequesting
                    ? '...'
                    : language === 'mr'
                    ? 'नोटिफिकेशन व अलर्ट ध्वनी सुरू करा'
                    : 'Allow Notifications & Alert Sound'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
