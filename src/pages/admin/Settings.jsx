import React, { useState } from 'react';
import { Settings as SettingsIcon, QrCode, Clock, RefreshCw, Printer, ExternalLink, ShieldAlert, Check } from 'lucide-react';
import { OfficeStatusToggle } from '../../components/admin/OfficeStatusToggle';
import { ZpLogo } from '../../components/common/ZpLogo';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const Settings = () => {
  const { officeCode, slotDuration, updateSlotDuration, resetToMockData, isOnline } = useQueue();
  const { t } = useLanguage();

  const [selectedDuration, setSelectedDuration] = useState(slotDuration);

  const handleSaveDuration = (mins) => {
    setSelectedDuration(mins);
    updateSlotDuration(mins);
  };

  const portalUrl = `${window.location.origin}/appointment/${officeCode}`;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Banner */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-base sm:text-xl font-bold text-slate-800 font-devanagari">
            {t('settingsTitle')}
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            सीईओ कार्यालय वेळ, स्लॉट व सार्वजनिक QR कोड नियंत्रण
          </p>
        </div>
      </div>

      {/* Responsive Grid: 2 columns on lg */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Left Column: Office Status & Slot Duration */}
        <div className="space-y-4 sm:space-y-6">
          {/* Office Online/Offline Control */}
          <section className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm">
            <OfficeStatusToggle />
          </section>

          {/* Appointment Duration Config */}
          <section className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm space-y-3 sm:space-y-4">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
              <Clock className="w-5 h-5 text-gov-700" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
                {t('slotDurationLabel')}
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              प्रत्येक नागरिकाच्या भेटीसाठी सरासरी वेळ निवडा. यानुसार रांगेतील अपेक्षित भेटीची वेळ आपोआप रीकॅल्क्युलेट होते.
            </p>

            <div className="grid grid-cols-4 gap-2 sm:gap-3 pt-1">
              {[10, 15, 20, 30].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSaveDuration(mins)}
                  className={`py-3 px-2 text-center rounded-xl sm:rounded-2xl text-xs sm:text-sm font-black transition-all cursor-pointer ${
                    selectedDuration === mins
                      ? 'bg-gov-900 text-white shadow-md ring-2 ring-gov-700 scale-[1.02]'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  {mins} {t('minutes')}
                </button>
              ))}
            </div>
          </section>

          {/* Demo State Reset */}
          <section className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
              <ShieldAlert className="w-5 h-5 text-amber-600" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
                डेटा व्यवस्थापन (Demo Reset)
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              डेमो चाचणीसाठी रांग आणि इतिहास पूर्ववत करण्यासाठी खालील बटण दाबा.
            </p>

            <button
              type="button"
              onClick={resetToMockData}
              className="w-full py-3 px-4 rounded-xl sm:rounded-2xl border border-slate-300 hover:bg-slate-50 active:scale-98 text-slate-700 text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <RefreshCw className="w-4 h-4 text-gov-700" />
              <span>{t('resetDataBtn')}</span>
            </button>
          </section>
        </div>

        {/* Right Column: Public QR Code Display / Print Desk Sign */}
        <div>
          <section className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-gov-700" />
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
                  {t('qrCodePrint')}
                </h3>
              </div>
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-gov-700 hover:text-gov-900 flex items-center gap-1"
              >
                <span>Live Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              हा अधिकृत QR कोड जिल्हा परिषद नांदेड मुख्य प्रवेशद्वारावर अथवा सीईओ कार्यालय प्रतीक्षा दालनात लावण्यासाठी प्रिंट करा.
            </p>

            {/* Printable Desk Sign Template */}
            <div className="p-5 sm:p-6 bg-slate-50 rounded-2xl sm:rounded-3xl border border-slate-200 text-center space-y-4">
              <div className="flex items-center justify-center gap-2">
                <ZpLogo size={36} />
                <div className="text-left leading-tight">
                  <span className="text-xs font-black text-gov-900 font-devanagari block">
                    जिल्हा परिषद नांदेड
                  </span>
                  <span className="text-[10px] text-amber-700 font-bold">
                    मा. मुख्य कार्यकारी अधिकारी कार्यालय
                  </span>
                </div>
              </div>

              <div className="inline-block p-4 bg-white rounded-2xl shadow-sm border border-slate-200">
                <svg
                  className="w-44 h-44 sm:w-52 sm:h-52 mx-auto"
                  viewBox="0 0 100 100"
                  fill="currentColor"
                >
                  <rect x="0" y="0" width="30" height="30" fill="#0f294a" rx="4" />
                  <rect x="5" y="5" width="20" height="20" fill="#ffffff" rx="2" />
                  <rect x="9" y="9" width="12" height="12" fill="#0f294a" rx="1" />

                  <rect x="70" y="0" width="30" height="30" fill="#0f294a" rx="4" />
                  <rect x="75" y="5" width="20" height="20" fill="#ffffff" rx="2" />
                  <rect x="79" y="9" width="12" height="12" fill="#0f294a" rx="1" />

                  <rect x="0" y="70" width="30" height="30" fill="#0f294a" rx="4" />
                  <rect x="5" y="75" width="20" height="20" fill="#ffffff" rx="2" />
                  <rect x="9" y="79" width="12" height="12" fill="#0f294a" rx="1" />

                  <rect x="36" y="4" width="6" height="6" fill="#0f294a" />
                  <rect x="46" y="4" width="6" height="6" fill="#0f294a" />
                  <rect x="56" y="4" width="6" height="6" fill="#0f294a" />
                  <rect x="36" y="16" width="6" height="6" fill="#0f294a" />
                  <rect x="56" y="16" width="6" height="6" fill="#0f294a" />

                  <rect x="4" y="36" width="6" height="6" fill="#0f294a" />
                  <rect x="16" y="36" width="6" height="6" fill="#0f294a" />
                  <rect x="4" y="46" width="6" height="6" fill="#0f294a" />
                  <rect x="24" y="46" width="6" height="6" fill="#0f294a" />

                  <circle cx="50" cy="50" r="10" fill="#0f294a" />
                  <circle cx="50" cy="50" r="6" fill="#f59e0b" />

                  <rect x="70" y="36" width="6" height="6" fill="#0f294a" />
                  <rect x="86" y="36" width="6" height="6" fill="#0f294a" />
                  <rect x="76" y="46" width="6" height="6" fill="#0f294a" />
                  <rect x="90" y="56" width="6" height="6" fill="#0f294a" />

                  <rect x="36" y="70" width="6" height="6" fill="#0f294a" />
                  <rect x="50" y="70" width="6" height="6" fill="#0f294a" />
                  <rect x="36" y="86" width="6" height="6" fill="#0f294a" />
                  <rect x="54" y="86" width="6" height="6" fill="#0f294a" />
                  <rect x="70" y="76" width="6" height="6" fill="#0f294a" />
                  <rect x="84" y="76" width="6" height="6" fill="#0f294a" />
                  <rect x="76" y="86" width="6" height="6" fill="#0f294a" />
                </svg>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-wider text-slate-800 block">
                  भेट टोकन मिळवण्यासाठी येथे स्कॅन करा
                </span>
                <span className="text-[11px] font-mono text-slate-500 break-all block px-2">
                  {portalUrl}
                </span>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl sm:rounded-2xl bg-gov-900 hover:bg-gov-950 text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer transition-all active:scale-95"
              >
                <Printer className="w-4 h-4" />
                <span>QR बोर्ड प्रिंट करा (Print Desk Sign)</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
