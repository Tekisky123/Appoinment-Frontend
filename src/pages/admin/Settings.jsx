import React, { useState, useEffect, useCallback } from 'react';
import {
  QrCode,
  Clock,
  Printer,
  ExternalLink,
  Download,
  Save,
  Play,
  CheckCircle2,
  XCircle,
  CalendarClock
} from 'lucide-react';
import { OfficeStatusToggle } from '../../components/admin/OfficeStatusToggle';
import { ZpLogo } from '../../components/common/ZpLogo';
import { QrCodeCanvas } from '../../components/common/QrCodeCanvas';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { settingsService } from '../../api';
import { formatDateTime } from '../../utils/timeUtils';

export const Settings = () => {
  const {
    officeCode,
    officeSettings,
    slotDuration,
    updateSettings,
    refreshAdminData,
    isActionLoading,
    showToast
  } = useQueue();
  const { t, language } = useLanguage();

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

  const [cronLogs, setCronLogs] = useState([]);
  const [isRunningCron, setIsRunningCron] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');

  // Keep local form synchronized when backend settings load (via scheduled microtask to avoid sync setState in effect)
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

  const loadCronLogs = useCallback(async () => {
    try {
      const res = await settingsService.getCronLogs(officeCode, 10);
      if (res && res.success && Array.isArray(res.logs)) {
        setCronLogs(res.logs);
      }
    } catch {
      // Ignore transient fetch errors
    }
  }, [officeCode]);

  useEffect(() => {
    let active = true;
    settingsService
      .getCronLogs(officeCode, 10)
      .then((res) => {
        if (active && res && res.success && Array.isArray(res.logs)) {
          setCronLogs(res.logs);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [officeCode]);

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      await updateSettings(formState);
    } catch {
      // Toast already shown by context
    }
  };

  const handleRunCronNow = async () => {
    setIsRunningCron(true);
    try {
      const res = await settingsService.runDailyMaintenance(officeCode, true);
      if (res && res.success) {
        showToast(res.message || 'Daily maintenance cron executed.', 'success');
        await Promise.all([loadCronLogs(), refreshAdminData({ silent: true })]);
      }
    } catch (err) {
      showToast(err.message || 'Cron execution failed.', 'error');
    } finally {
      setIsRunningCron(false);
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `zp-nanded-ceo-portal-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const portalUrl = `${window.location.origin}/appointment/${officeCode}`;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="no-print bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 font-devanagari">
          {t('settingsTitle')}
        </h2>
        <p className="text-xs text-slate-500 mt-0.5">
          {language === 'mr'
            ? 'कार्यालयीन वेळ, स्लॉट कालावधी, स्वयंचलित क्रॉन वेळापत्रक व सार्वजनिक QR कोड व्यवस्थापन'
            : 'Manage office timings, slot duration, automated Vercel cron maintenance, and entrance QR code'}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (7 cols): Status, Timing Config & Automated Cron */}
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
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
                {language === 'mr' ? 'वेळ व स्लॉट सेटिंग्ज' : 'Timings & Queue Configuration'}
              </h3>
            </div>

            {/* Slot Duration Buttons */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                {t('slotDurationLabel')}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[10, 15, 20, 30].map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({ ...prev, appointmentDurationMinutes: mins }))
                    }
                    className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-semibold border transition-colors cursor-pointer tabular-nums ${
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
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {language === 'mr' ? 'सुरू वेळ' : 'Opening Time'}
                </label>
                <input
                  type="time"
                  value={formState.openingTime}
                  onChange={(e) => setFormState({ ...formState, openingTime: e.target.value })}
                  className="w-full px-2.5 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {language === 'mr' ? 'बंद वेळ' : 'Closing Time'}
                </label>
                <input
                  type="time"
                  value={formState.closingTime}
                  onChange={(e) => setFormState({ ...formState, closingTime: e.target.value })}
                  className="w-full px-2.5 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {language === 'mr' ? 'दैनिक मर्यादा' : 'Max Queue'}
                </label>
                <input
                  type="number"
                  min={5}
                  max={500}
                  value={formState.maxDailyQueue}
                  onChange={(e) => setFormState({ ...formState, maxDailyQueue: Number(e.target.value) })}
                  className="w-full px-2.5 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg font-mono outline-none focus:border-gov-700"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {language === 'mr' ? 'हेल्पलाईन' : 'Helpline'}
                </label>
                <input
                  type="text"
                  value={formState.helpline}
                  onChange={(e) => setFormState({ ...formState, helpline: e.target.value })}
                  className="w-full px-2.5 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg font-mono outline-none focus:border-gov-700"
                />
              </div>
            </div>

            {/* Cron Automation Toggles */}
            <div className="pt-3 border-t border-slate-100 space-y-2.5">
              <span className="text-xs font-semibold text-slate-700 block">
                {language === 'mr' ? 'स्वयंचलित क्रॉन नियम (Automation Rules)' : 'Automated Cron Rules'}
              </span>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.autoRolloverEnabled}
                  onChange={(e) =>
                    setFormState({ ...formState, autoRolloverEnabled: e.target.checked })
                  }
                  className="mt-0.5 rounded border-slate-300 text-gov-900 focus:ring-gov-700"
                />
                <span>
                  <strong className="font-semibold">
                    {language === 'mr' ? 'मध्यरात्री रांग रीसेट (Daily Midnight Rollover)' : 'Daily Midnight Queue Rollover'}
                  </strong>
                  <span className="block text-slate-500">
                    {language === 'mr'
                      ? 'मागील दिवसाचे प्रलंबित टोकन मध्यरात्री (12:00 AM IST) आपोआप समाप्त घोषित केले जातील.'
                      : 'Automatically expires unattended appointments from previous dates at 00:00 IST.'}
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.autoCloseAtClosingTime}
                  onChange={(e) =>
                    setFormState({ ...formState, autoCloseAtClosingTime: e.target.checked })
                  }
                  className="mt-0.5 rounded border-slate-300 text-gov-900 focus:ring-gov-700"
                />
                <span>
                  <strong className="font-semibold">
                    {language === 'mr' ? 'बंद वेळी स्वयंचलित ऑफलाईन' : 'Auto-Offline after Closing Time'}
                  </strong>
                  <span className="block text-slate-500">
                    {language === 'mr'
                      ? 'कार्यालयीन बंद वेळेनंतर नोंदणी आपोआप बंद होईल.'
                      : 'Automatically pauses registrations once closing time (IST) is reached.'}
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formState.autoOpenAtOpeningTime}
                  onChange={(e) =>
                    setFormState({ ...formState, autoOpenAtOpeningTime: e.target.checked })
                  }
                  className="mt-0.5 rounded border-slate-300 text-gov-900 focus:ring-gov-700"
                />
                <span>
                  <strong className="font-semibold">
                    {language === 'mr' ? 'सुरू वेळी स्वयंचलित ऑनलाईन' : 'Auto-Online during Office Hours'}
                  </strong>
                  <span className="block text-slate-500">
                    {language === 'mr'
                      ? 'कार्यालयीन वेळेत नोंदणी आपोआप सुरू होईल.'
                      : 'Automatically enables registrations between opening and closing hours (IST).'}
                  </span>
                </span>
              </label>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={isActionLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{language === 'mr' ? 'सेटिंग्ज जतन करा' : 'Save Settings'}</span>
              </button>
            </div>
          </form>

          {/* Cron Health & Execution Logs */}
          <section className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-gov-700" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
                    {language === 'mr' ? 'स्वयंचलित क्रॉन स्थिती (Vercel Cron)' : 'Cron Job & Maintenance Log'}
                  </h3>
                  <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                    Schedule: 30 18 * * * UTC (00:00 IST Daily) • Endpoint: /api/cron/daily-maintenance
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isRunningCron}
                onClick={handleRunCronNow}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
              >
                <Play className="w-3.5 h-3.5 text-gov-700" />
                <span>
                  {isRunningCron
                    ? '...'
                    : language === 'mr'
                    ? 'आत्ता क्रॉन चालवा'
                    : 'Run Maintenance Now'}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 block">Last Rollover Date</span>
                <span className="font-mono font-semibold text-slate-800">
                  {officeSettings.lastRolloverDate || '—'}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 block">Last Cron Status</span>
                <span className="font-semibold text-slate-800">
                  {officeSettings.lastCronStatus || 'READY'}
                </span>
              </div>
              <div className="col-span-2 sm:col-span-1 p-2.5 rounded-lg bg-slate-50 border border-slate-200/80">
                <span className="text-slate-500 block">Last Run</span>
                <span className="font-medium text-slate-800 tabular-nums">
                  {officeSettings.lastCronRunAt
                    ? formatDateTime(officeSettings.lastCronRunAt, language)
                    : 'Not run yet'}
                </span>
              </div>
            </div>

            {cronLogs.length > 0 && (
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 text-xs">
                  {cronLogs.map((log) => (
                    <div key={log._id} className="px-3 py-2.5 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2 min-w-0">
                        {log.status === 'SUCCESS' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-600 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-slate-800 truncate">{log.message}</p>
                          <p className="text-[11px] text-slate-400 font-mono">
                            {log.triggerSource} • {log.durationMs}ms
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap tabular-nums">
                        {formatDateTime(log.executedAt, language)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right Column (5 cols): Scannable Entrance QR Poster */}
        <div className="lg:col-span-5">
          <section className="print-clean bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov space-y-4">
            <div className="no-print flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-gov-700" />
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-700">
                  {t('qrCodePrint')}
                </h3>
              </div>
              <a
                href={portalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-gov-700 hover:text-gov-900 inline-flex items-center gap-1"
              >
                <span>Open Portal</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="p-6 bg-slate-50 rounded-xl border border-slate-200 text-center space-y-4">
              <div className="flex items-center justify-center gap-2.5">
                <ZpLogo size={36} />
                <div className="text-left leading-tight">
                  <span className="text-xs font-bold text-gov-900 font-devanagari block">
                    {t('govTitle')}
                  </span>
                  <span className="text-[11px] text-amber-700 font-semibold">{t('ceoOffice')}</span>
                </div>
              </div>

              <div className="inline-block p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
                <QrCodeCanvas value={portalUrl} size={196} onDataUrlReady={setQrDataUrl} />
              </div>

              <div className="space-y-1">
                <p className="text-xs font-bold text-slate-900 font-devanagari">
                  {language === 'mr'
                    ? 'भेट टोकन नोंदणीसाठी QR कोड स्कॅन करा'
                    : 'Scan QR Code to Register Appointment'}
                </p>
                <p className="text-[11px] font-mono text-slate-500 break-all px-2">{portalUrl}</p>
              </div>

              <div className="no-print flex flex-col sm:flex-row items-center justify-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PNG</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>{language === 'mr' ? 'प्रिंट पोस्टर' : 'Print Poster'}</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
