import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, AlertOctagon, RotateCw, ShieldCheck, MapPin, Building2, PhoneCall } from 'lucide-react';
import { ZpLogo } from '../../components/common/ZpLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const Unavailable = () => {
  const { officeCode } = useParams();
  const navigate = useNavigate();
  const { isOnline, showToast } = useQueue();
  const { t, language } = useLanguage();

  const handleTryAgain = () => {
    if (isOnline) {
      showToast('Office is now Online! Opening appointment form...', 'success');
      navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}`, { replace: true });
    } else {
      showToast(
        language === 'mr'
          ? 'सध्या साहेब उपलब्ध नाहीत. कृपया काही वेळाने पुन्हा तपासा.'
          : 'Sir is currently not available. Please check back later.',
        'warning'
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between antialiased p-4 sm:p-6 lg:p-8">
      <ToastNotification />

      {/* Top Header */}
      <div className="max-w-2xl w-full mx-auto flex items-center justify-between pt-2">
        <div className="flex items-center gap-2.5">
          <ZpLogo size={42} />
          <div>
            <span className="text-xs sm:text-sm font-black text-gov-900 font-devanagari block leading-tight">
              {t('govTitle')}
            </span>
            <span className="text-[10px] sm:text-xs text-amber-700 font-bold">
              {t('ceoOffice')}
            </span>
          </div>
        </div>
        <LanguageSwitcher />
      </div>

      {/* Center Notice Card */}
      <main className="max-w-md sm:max-w-lg w-full mx-auto my-auto text-center space-y-5">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-gov-lg space-y-5">
          {/* Logo & Offline Icon Badge */}
          <div className="relative inline-block mx-auto">
            <ZpLogo size={88} className="opacity-95" />
            <div className="absolute -bottom-1 -right-1 bg-rose-600 text-white p-2.5 rounded-full ring-4 ring-white shadow-md">
              <AlertOctagon className="w-6 h-6" />
            </div>
          </div>

          {/* Status Badge */}
          <div>
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-black bg-rose-100 text-rose-800">
              <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" />
              <span>कार्यालय स्थिती: बंद (OFFLINE)</span>
            </span>
          </div>

          {/* Primary Mandatory Notice Messages */}
          <div className="space-y-3 pt-1">
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug font-devanagari">
              "सध्या साहेब उपलब्ध नाहीत. कृपया नंतर प्रयत्न करा."
            </h1>

            <p className="text-sm sm:text-base font-semibold text-slate-600 italic">
              "Sir is currently not available. Please try again later."
            </p>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed border-t border-slate-100 pt-3">
              {t('unavailableNotice')}
            </p>
          </div>

          {/* Try Again Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleTryAgain}
              className="w-full py-3.5 sm:py-4 px-6 rounded-xl sm:rounded-2xl bg-gov-900 hover:bg-gov-950 active:scale-95 text-white text-sm sm:text-base font-bold shadow-md shadow-gov-900/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCw className="w-4 h-4 sm:w-5 sm:h-5" />
              <span>{t('btnTryAgain')}</span>
            </button>
          </div>
        </div>

        {/* Office Contact Info */}
        <div className="text-center text-xs text-slate-500 space-y-1">
          <p className="font-semibold text-slate-700">मा. मुख्य कार्यकारी अधिकारी कार्यालय</p>
          <p>जिल्हा परिषद प्रशासकीय भवन, स्टेशन रोड, नांदेड - ४३१६०१</p>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-[10px] sm:text-xs text-slate-400 py-3">
        जिल्हा परिषद नांदेड • अधिकृत ई-कार्यालय व डिजिटल रांग व्यवस्था
      </footer>
    </div>
  );
};
