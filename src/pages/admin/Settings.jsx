import React, { useState, useEffect } from 'react';
import { QrCode, Clock, Printer, ExternalLink, Download, Save } from 'lucide-react';
import { OfficeStatusToggle } from '../../components/admin/OfficeStatusToggle';
import { ZpLogo } from '../../components/common/ZpLogo';
import { QrCodeCanvas } from '../../components/common/QrCodeCanvas';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const Settings = () => {
  const { officeCode, officeSettings, slotDuration, updateSettings, isActionLoading } = useQueue();
  const { t } = useLanguage();

  const [formState, setFormState] = useState({
    appointmentDurationMinutes: slotDuration || 15,
    openingTime: officeSettings.openingTime || '14:00',
    closingTime: officeSettings.closingTime || '17:30',
    maxDailyQueue: officeSettings.maxDailyQueue || 50,
    helpline: officeSettings.helpline || '02462-234567',
    autoRolloverEnabled: officeSettings.autoRolloverEnabled ?? true,
    autoCloseAtClosingTime: officeSettings.autoCloseAtClosingTime ?? false,
    autoOpenAtOpeningTime: officeSettings.autoOpenAtOpeningTime ?? false
  });

  const [qrDataUrl, setQrDataUrl] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setFormState({
        appointmentDurationMinutes: officeSettings.appointmentDurationMinutes || slotDuration || 15,
        openingTime: officeSettings.openingTime || '14:00',
        closingTime: officeSettings.closingTime || '17:30',
        maxDailyQueue: officeSettings.maxDailyQueue || 50,
        helpline: officeSettings.helpline || '02462-234567',
        autoRolloverEnabled: officeSettings.autoRolloverEnabled ?? true,
        autoCloseAtClosingTime: officeSettings.autoCloseAtClosingTime ?? false,
        autoOpenAtOpeningTime: officeSettings.autoOpenAtOpeningTime ?? false
      });
    }, 0);
    return () => clearTimeout(timer);
  }, [officeSettings, slotDuration]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(formState);
    } catch {
      // Handled by QueueContext
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = 'zp-nanded-ceo-portal-qr.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const portalUrl = `${window.location.origin}/appointment/${officeCode}`;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Page Header */}
      <div className="no-print bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          {t('settingsTitle')}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">{t('settingsSubtitle')}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Status, Timing Config & Daily Rules */}
        <div className="no-print lg:col-span-7 space-y-5">
          {/* Office Online / Offline */}
          <section className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov">
            <OfficeStatusToggle />
          </section>

          {/* Office Timings & Slot Duration Form */}
          <form
            onSubmit={handleSaveConfig}
            className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov space-y-4"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
              <Clock className="w-4 h-4 text-gov-700" />
              <h3 className="text-xs sm:text-sm font-bold text-slate-700">
                {t('timingsConfigTitle')}
              </h3>
            </div>

            {/* Visit Duration Buttons */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                {t('slotDurationLabel')}
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[10, 15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({ ...prev, appointmentDurationMinutes: mins }))
                    }
                    className={`min-h-[44px] py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer tabular-nums ${
                      formState.appointmentDurationMinutes === mins
                        ? 'bg-gov-900 text-white border-gov-900'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    {mins} {t('minutes')}
                  </button>
                ))}
              </div>
            </div>

            {/* Timings, Capacity, Helpline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t('openingTimeLabel')}
                </label>
                <input
                  type="time"
                  dir="ltr"
                  value={formState.openingTime}
                  onChange={(e) => setFormState({ ...formState, openingTime: e.target.value })}
                  className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t('closingTimeLabel')}
                </label>
                <input
                  type="time"
                  dir="ltr"
                  value={formState.closingTime}
                  onChange={(e) => setFormState({ ...formState, closingTime: e.target.value })}
                  className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t('maxQueueLabel')}
                </label>
                <input
                  type="number"
                  dir="ltr"
                  min={5}
                  max={500}
                  value={formState.maxDailyQueue}
                  onChange={(e) =>
                    setFormState({ ...formState, maxDailyQueue: Number(e.target.value) })
                  }
                  className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-sm border border-slate-300 rounded-lg font-mono outline-none focus:border-gov-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {t('helplineLabel')}
                </label>
                <input
                  type="text"
                  dir="ltr"
                  value={formState.helpline}
                  onChange={(e) => setFormState({ ...formState, helpline: e.target.value })}
                  className="w-full min-h-[44px] px-2.5 py-2 text-base sm:text-sm border border-slate-300 rounded-lg font-mono outline-none focus:border-gov-700"
                />
              </div>
            </div>

            {/* Daily Automatic Rules */}
            <div className="pt-3 border-t border-slate-100 space-y-3">
              <span className="text-xs font-semibold text-slate-700 block">
                {t('dailyRulesTitle')}
              </span>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.autoRolloverEnabled}
                  onChange={(e) =>
                    setFormState({ ...formState, autoRolloverEnabled: e.target.checked })
                  }
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-gov-900 focus:ring-gov-700 flex-shrink-0"
                />
                <span>
                  <strong className="font-semibold block">{t('autoRolloverTitle')}</strong>
                  <span className="block text-slate-500 mt-0.5">{t('autoRolloverDesc')}</span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.autoCloseAtClosingTime}
                  onChange={(e) =>
                    setFormState({ ...formState, autoCloseAtClosingTime: e.target.checked })
                  }
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-gov-900 focus:ring-gov-700 flex-shrink-0"
                />
                <span>
                  <strong className="font-semibold block">{t('autoCloseTitle')}</strong>
                  <span className="block text-slate-500 mt-0.5">{t('autoCloseDesc')}</span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.autoOpenAtOpeningTime}
                  onChange={(e) =>
                    setFormState({ ...formState, autoOpenAtOpeningTime: e.target.checked })
                  }
                  className="mt-0.5 w-4 h-4 rounded border-slate-300 text-gov-900 focus:ring-gov-700 flex-shrink-0"
                />
                <span>
                  <strong className="font-semibold block">{t('autoOpenTitle')}</strong>
                  <span className="block text-slate-500 mt-0.5">{t('autoOpenDesc')}</span>
                </span>
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isActionLoading}
                className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{t('saveSettingsBtn')}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Entrance QR Poster */}
        <div className="lg:col-span-5">
          <section className="print-clean bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov space-y-4">
            <div className="no-print flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2 min-w-0">
                <QrCode className="w-4 h-4 text-gov-700 flex-shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-700 truncate">
                  {t('qrCodePrint')}
                </h3>
              </div>
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-gov-700 hover:text-gov-900 inline-flex items-center gap-1 flex-shrink-0"
              >
                <span>{t('openPortalLink')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-4 sm:p-6 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-4">
              <div className="flex items-center justify-center gap-2.5">
                <ZpLogo size={36} />
                <div className="text-left leading-tight">
                  <span className="text-xs font-bold text-gov-900 block">
                    {t('govTitle')}
                  </span>
                  <span className="text-[11px] text-amber-700 font-semibold">{t('ceoOffice')}</span>
                </div>
              </div>

              <div className="inline-block p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                <QrCodeCanvas value={portalUrl} size={196} onDataUrlReady={setQrDataUrl} />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900">{t('scanQrInstruction')}</p>
                <p dir="ltr" className="text-[11px] font-mono text-slate-500 break-all px-2">
                  {portalUrl}
                </p>
              </div>

              <div className="no-print flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{t('downloadPngBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{t('printPosterBtn')}</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
