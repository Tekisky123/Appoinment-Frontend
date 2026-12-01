import React, { useState, useEffect } from 'react';
import { WifiOff, Download, X, Smartphone } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const NetworkBanner = () => {
  const { isNetworkOnline } = useQueue();
  const { t } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);
  const [showIosModal, setShowIosModal] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallBanner(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) {
      setShowInstallBanner(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    const isIos = /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
    if (isIos && !deferredPrompt) {
      setShowIosModal(true);
      return;
    }

    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallBanner(false);
    }
    setDeferredPrompt(null);
  };

  return (
    <>
      {/* Offline Alert Bar */}
      {!isNetworkOnline && (
        <div
          role="alert"
          className="bg-red-700 text-white px-3 py-2 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border-b border-red-900"
        >
          <WifiOff className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
          <span>{t('networkOffline')}</span>
        </div>
      )}

      {/* PWA Install Banner (Mobile First) */}
      {showInstallBanner && (
        <div className="bg-slate-800 text-white border-b border-slate-700 px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-xs sm:text-sm">
          <div className="flex items-center gap-2 min-w-0">
            <Smartphone className="w-4 h-4 text-amber-400 flex-shrink-0" aria-hidden="true" />
            <span className="font-medium truncate">
              ZP Queue अ‍ॅप फोनवर इंस्टॉल करा (Add to Home Screen)
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              type="button"
              onClick={handleInstallClick}
              className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-3 py-1.5 min-h-[36px] rounded text-xs flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('installPwaBtn')}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowInstallBanner(false)}
              aria-label="Dismiss install banner"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* iOS Install Guide Modal */}
      {showIosModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
          role="dialog"
          aria-modal="true"
          aria-label="Install on iPhone or iPad"
        >
          <div className="bg-white rounded-md border border-slate-300 max-w-sm w-full p-5 text-slate-900">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="font-bold text-sm">Install on iPhone / iPad</h3>
              <button
                type="button"
                onClick={() => setShowIosModal(false)}
                aria-label="Close"
                className="p-1 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-4 space-y-3 text-sm leading-relaxed text-slate-700">
              <p>To install this Government Queue app on iOS Safari:</p>
              <ol className="list-decimal pl-5 space-y-1.5">
                <li>Tap the <strong>Share</strong> icon in the bottom Safari bar.</li>
                <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
                <li>Tap <strong>Add</strong> in the top right corner.</li>
              </ol>
            </div>
            <button
              type="button"
              onClick={() => setShowIosModal(false)}
              className="w-full min-h-[44px] bg-slate-900 hover:bg-slate-800 text-white py-2 rounded text-sm font-semibold cursor-pointer"
            >
              Got it (समजले)
            </button>
          </div>
        </div>
      )}
    </>
  );
};
