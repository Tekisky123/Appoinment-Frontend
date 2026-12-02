import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertOctagon, RotateCw, Clock, PhoneCall } from 'lucide-react';
import { ZpLogo } from '../../components/common/ZpLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const Unavailable = () => {
  const { officeCode } = useParams();
  const resolvedOffice = officeCode || 'zp-ceo-nanded';
  const navigate = useNavigate();
  const { isOnline, officeSettings, refreshOfficeStatus, showToast } = useQueue();
  const { t, language } = useLanguage();
  const [checking, setChecking] = useState(false);

  // Auto-redirect as soon as background poll detects office is back ONLINE
  useEffect(() => {
    if (isOnline) {
      navigate(`/appointment/${resolvedOffice}`, { replace: true });
    }
  }, [isOnline, resolvedOffice, navigate]);

  const handleTryAgain = async () => {
    setChecking(true);
    try {
      const onlineNow = await refreshOfficeStatus();
      if (onlineNow) {
        showToast(
          language === 'mr' ? 'कार्यालय सुरू झाले आहे!' : 'Office is now online.',
          'success'
        );
        navigate(`/appointment/${resolvedOffice}`, { replace: true });
      } else {
        showToast(
          language === 'mr'
            ? 'सध्या नोंदणी बंद आहे. कृपया काही वेळाने पुन्हा प्रयत्न करा.'
            : 'Registrations are still paused. Please check back shortly.',
          'warning'
        );
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      <div>
        <ToastNotification />

        <header className="bg-gov-900 text-white border-b-2 border-amber-500">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ZpLogo size={38} className="rounded-full bg-white/10 p-0.5" />
              <div className="leading-tight">
                <span className="text-sm font-bold text-white font-devanagari block">
                  {t('govTitle')}
                </span>
                <span className="text-xs text-amber-300 font-medium">{t('ceoOffice')}</span>
              </div>
            </div>
            <LanguageSwitcher variant="dark" />
          </div>
        </header>
      </div>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-gov p-6 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <AlertOctagon className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
              {language === 'mr' ? 'कार्यालय स्थिती: बंद (OFFLINE)' : 'Office Status: OFFLINE'}
            </span>

            <h1 className="text-lg sm:text-xl font-bold text-slate-900 font-devanagari pt-1">
              {t('unavailableTitle')}
            </h1>

            <p className="text-sm font-medium text-slate-700 font-devanagari">
              {language === 'mr' ? t('unavailableMarathiMsg') : t('unavailableEnglishMsg')}
            </p>

            <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
              {t('unavailableNotice')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-left text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div>
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {language === 'mr' ? 'वेळ' : 'Hours'}
              </span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {officeSettings.openingTime} – {officeSettings.closingTime}
              </span>
            </div>
            <div>
              <span className="text-slate-400 flex items-center gap-1">
                <PhoneCall className="w-3 h-3" />
                {language === 'mr' ? 'हेल्पलाईन' : 'Helpline'}
              </span>
              <span className="font-semibold text-slate-800 tabular-nums">
                {officeSettings.helpline || '02462-234567'}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={checking}
            onClick={handleTryAgain}
            className="w-full py-3 px-5 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{t('btnTryAgain')}</span>
          </button>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-3.5 px-4 text-center text-xs text-slate-500">
        {language === 'mr'
          ? 'जिल्हा परिषद नांदेड • प्रशासकीय भवन, स्टेशन रोड, नांदेड'
          : 'Zilla Parishad Nanded • Administrative Building, Station Road, Nanded'}
      </footer>
    </div>
  );
};
