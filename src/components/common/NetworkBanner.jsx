import React, { useState, useEffect } from 'react';
import { WifiOff, Download, X, HelpCircle, Smartphone } from 'lucide-react';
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

    // Check if running in standalone mode already
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
    if (isStandalone) {
      setShowInstallBanner(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    // Check if iOS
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
        <div className="bg-rose-600 text-white px-3 py-1.5 text-xs font-semibold flex items-center justify-center gap-2 shadow-inner">
          <WifiOff className="w-3.5 h-3.5 animate-pulse" />
          <span>{t('networkOffline')}</span>
        </div>
      )}

      {/* PWA Install Banner (Mobile First) */}
      {showInstallBanner && (
        <div className="bg-gov-900 text-white border-b border-gov-800 px-3.5 py-2 flex items-center justify-between gap-3 text-xs shadow-md">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-amber-400 flex-shrink-0" />
            <span className="font-medium">
              ZP Queue अ‍ॅप फोनवर इंस्टॉल करा (Add to Home Screen)
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={handleInstallClick}
              className="bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-900 font-bold px-3 py-1 rounded-lg text-xs flex items-center gap-1 shadow"
            >
              <Download className="w-3 h-3" />
              <span>{t('installPwaBtn')}</span>
            </button>
            <button
              onClick={() => setShowInstallBanner(false)}
              className="p-1 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* iOS Install Guide Modal */}
      {showIosModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 text-slate-800 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b">
              <h3 className="font-bold text-sm">Install on iPhone / iPad</h3>
              <button onClick={() => setShowIosModal(false)} className="text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="py-4 space-y-3 text-xs leading-relaxed text-slate-600">
              <p>To install this Government Queue app on iOS Safari:</p>
              <ol className="list-decimal pl-4 space-y-1.5">
                <li>Tap the <strong>Share</strong> icon in the bottom Safari bar.</li>
                <li>Scroll down and tap <strong>'Add to Home Screen'</strong> (+).</li>
                <li>Tap <strong>'Add'</strong> in the top right corner.</li>
              </ol>
            </div>
            <button
              onClick={() => setShowIosModal(false)}
              className="w-full bg-gov-900 text-white py-2 rounded-xl text-xs font-semibold"
            >
              Got it (समजले)
            </button>
          </div>
        </div>
      )}
    </>
  );
};
