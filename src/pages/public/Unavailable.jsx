import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AlertOctagon, RotateCw } from 'lucide-react';
import { PublicGovHeader } from '../../components/common/GovHeader';
import { ZpLogo } from '../../components/common/ZpLogo';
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
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between pb-safe">
      <ToastNotification />
      <PublicGovHeader />

      {/* Center Official Notice Card */}
      <main className="flex-1 flex flex-col items-center justify-center px-3 py-6 sm:p-6">
        <div className="max-w-lg w-full bg-white rounded-md border border-slate-300 border-t-4 border-t-red-700 p-5 sm:p-7 text-center space-y-5">
          {/* Logo & Offline Icon */}
          <div className="flex flex-col items-center gap-3">
            <ZpLogo size={72} />
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded text-xs font-bold bg-red-50 text-red-900 border border-red-300">
              <AlertOctagon className="w-4 h-4 text-red-700" aria-hidden="true" />
              <span>कार्यालय स्थिती: बंद (OFFLINE)</span>
            </span>
          </div>

          {/* Primary Mandatory Notice Messages */}
          <div className="space-y-2.5 pt-1">
            <h1 className="text-lg sm:text-2xl font-bold text-slate-900 leading-snug font-devanagari">
              "सध्या साहेब उपलब्ध नाहीत. कृपया नंतर प्रयत्न करा."
            </h1>

            <p className="text-sm sm:text-base font-semibold text-slate-700">
              "Sir is currently not available. Please try again later."
            </p>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed border-t border-slate-200 pt-3">
              {t('unavailableNotice')}
            </p>
          </div>

          {/* Try Again Button */}
          <div>
            <button
              type="button"
              onClick={handleTryAgain}
              className="w-full min-h-[48px] py-3 px-5 rounded bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCw className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
              <span>{t('btnTryAgain')}</span>
            </button>
          </div>

          {/* Office Contact Info */}
          <div className="text-center text-xs text-slate-700 pt-3 border-t border-slate-200 space-y-0.5">
            <p className="font-bold text-slate-900">मा. मुख्य कार्यकारी अधिकारी कार्यालय</p>
            <p>जिल्हा परिषद प्रशासकीय भवन, स्टेशन रोड, नांदेड - ४३१६०१</p>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-700 py-4 px-3 border-t border-slate-300 bg-white">
        जिल्हा परिषद नांदेड | अधिकृत ई-कार्यालय व डिजिटल रांग व्यवस्था
      </footer>
    </div>
  );
};
