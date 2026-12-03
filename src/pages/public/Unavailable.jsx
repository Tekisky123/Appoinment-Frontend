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
  const { t, isRtl } = useLanguage();
  const [checking, setChecking] = useState(false);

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
        showToast(t('officeBackOnline'), 'success');
        navigate(`/appointment/${resolvedOffice}`, { replace: true });
      } else {
        showToast(t('officeStillPaused'), 'warning');
      }
    } finally {
      setChecking(false);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-50 flex flex-col justify-between overflow-x-hidden"
    >
      <div>
        <ToastNotification />

        <header className="bg-gov-900 text-white border-b-2 border-amber-500">
          <div className="max-w-4xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <ZpLogo size={36} className="rounded-full bg-white/10 p-0.5 flex-shrink-0" />
              <div className="leading-tight min-w-0">
                <span className="text-sm font-bold text-white block truncate">
                  {t('govTitle')}
                </span>
                <span className="text-xs text-amber-300 font-medium block truncate">
                  {t('ceoOffice')}
                </span>
              </div>
            </div>
            <LanguageSwitcher variant="dark" />
          </div>
        </header>
      </div>

      <main className="flex-1 flex items-center justify-center p-3 sm:p-6">
        <div className="max-w-md w-full bg-white rounded-xl border border-slate-200 shadow-gov p-5 sm:p-8 text-center space-y-5">
          <div className="w-14 h-14 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
            <AlertOctagon className="w-7 h-7" />
          </div>

          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
              {t('notAcceptingAppointments')}
            </span>

            <h1 className="text-lg sm:text-xl font-bold text-slate-900 pt-1">
              {t('unavailableTitle')}
            </h1>

            <p className="text-sm font-medium text-slate-700">
              {t('unavailableMarathiMsg')}
            </p>

            <p className="text-xs text-slate-500 leading-relaxed pt-2 border-t border-slate-100">
              {t('unavailableNotice')}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-left text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div>
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {t('hoursLabel')}
              </span>
              <span dir="ltr" className="font-semibold text-slate-800 tabular-nums inline-block mt-0.5">
                {officeSettings.openingTime} – {officeSettings.closingTime}
              </span>
            </div>
            <div>
              <span className="text-slate-400 flex items-center gap-1">
                <PhoneCall className="w-3 h-3" />
                {t('helplineLabel')}
              </span>
              <span dir="ltr" className="font-semibold text-slate-800 tabular-nums inline-block mt-0.5">
                {officeSettings.helpline || '02462-234567'}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={checking}
            onClick={handleTryAgain}
            className="w-full min-h-[48px] py-3 px-5 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
            <span>{t('btnTryAgain')}</span>
          </button>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-3.5 px-4 text-center text-xs text-slate-500">
        {t('publicFooter')}
      </footer>
    </div>
  );
};
