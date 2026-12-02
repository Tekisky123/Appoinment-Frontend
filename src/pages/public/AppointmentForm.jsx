import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  User,
  Phone,
  MapPin,
  FileText,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Building2,
  Clock,
  Search,
  CheckCircle2,
  PhoneCall,
  BellRing,
  Volume2,
  ShieldAlert
} from 'lucide-react';
import { ZpLogo } from '../../components/common/ZpLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { NetworkBanner } from '../../components/common/NetworkBanner';
import { ToastNotification } from '../../components/common/ToastNotification';
import { PermissionGateModal } from '../../components/common/PermissionGateModal';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { NANDED_TALUKAS, APPOINTMENT_REASONS } from '../../data/nandedOptions';
import { appointmentService } from '../../api';
import {
  formatDateTime,
  formatCountdownMMSS,
  computeClientWaitCountdown
} from '../../utils/timeUtils';
import {
  getNotificationPermissionState,
  isAudioUnlocked,
  areCompulsoryPermissionsReady,
  requestCompulsoryPermissions,
  getStoredPushSubscription
} from '../../utils/alertHelper';

const createClientRequestId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

export const AppointmentForm = () => {
  const { officeCode } = useParams();
  const resolvedOffice = officeCode || 'zp-ceo-nanded';
  const navigate = useNavigate();
  const {
    isOnline,
    officeStatusLoaded,
    officeSettings,
    slotDuration,
    submitAppointment,
    isNetworkOnline,
    showToast
  } = useQueue();
  const { t, language } = useLanguage();

  const [activeTab, setActiveTab] = useState('book'); // 'book' | 'track'

  // Synchronous double-click lock & idempotency key
  const submitLockRef = useRef(false);
  const clientRequestIdRef = useRef(createClientRequestId());

  // Compulsory Permission State
  const [notifPermission, setNotifPermission] = useState(() => getNotificationPermissionState());
  const [soundReady, setSoundReady] = useState(() => isAudioUnlocked());
  const [pushSub, setPushSub] = useState(() => getStoredPushSubscription());
  const [permissionError, setPermissionError] = useState('');
  const [isRequestingPerm, setIsRequestingPerm] = useState(false);

  // Continuously enforce permission gate popup on 'book' tab when office is online and permissions not granted
  const needsPermissionGate =
    officeStatusLoaded &&
    isOnline &&
    activeTab === 'book' &&
    !areCompulsoryPermissionsReady();

  // Redirect if office is verified offline (only when on 'book' tab)
  useEffect(() => {
    if (officeStatusLoaded && !isOnline && activeTab === 'book') {
      navigate(`/appointment/${resolvedOffice}/unavailable`, { replace: true });
    }
  }, [officeStatusLoaded, isOnline, activeTab, resolvedOffice, navigate]);

  const initialForm = {
    applicantName: '',
    mobileNumber: '',
    reason: '',
    customReason: '',
    details: '',
    location: '',
    taluka: 'Nanded'
  };

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Token Tracker State
  const [trackId, setTrackId] = useState('');
  const [trackResult, setTrackResult] = useState(null);
  const [trackClockOffsetMs, setTrackClockOffsetMs] = useState(0);
  const [trackError, setTrackError] = useState('');
  const [isTracking, setIsTracking] = useState(false);

  const handleEnableCompulsoryAlerts = async () => {
    if (isRequestingPerm) return false;
    setIsRequestingPerm(true);
    setPermissionError('');
    try {
      const result = await requestCompulsoryPermissions(appointmentService);
      setNotifPermission(result.permission);
      setSoundReady(Boolean(result.audioUnlocked));
      if (result.subscription) {
        setPushSub(result.subscription);
      }

      if (!result.ok) {
        const msg =
          result.permission === 'denied'
            ? language === 'mr'
              ? 'नोटिफिकेशन परवानगी नाकारली आहे. कृपया ब्राउझरच्या Site Settings मधून Notifications Allow करा.'
              : 'Notifications are blocked. Please enable Notifications in your browser Site Settings to continue.'
            : language === 'mr'
            ? 'अर्ज सादर करण्यासाठी नोटिफिकेशन व अलर्ट ध्वनी परवानगी अनिवार्य आहे.'
            : 'Notification & alert sound permission is compulsory before submitting.';
        setPermissionError(msg);
        return false;
      }

      showToast(
        language === 'mr'
          ? 'नोटिफिकेशन व अलर्ट ध्वनी परवानगी सक्रिय झाली.'
          : 'Notifications and alert sound enabled.',
        'success'
      );
      return true;
    } finally {
      setIsRequestingPerm(false);
    }
  };

  const validate = () => {
    const errs = {};
    const trimmedName = formData.applicantName.trim();
    if (!trimmedName || trimmedName.length < 2 || /^\d+$/.test(trimmedName)) {
      errs.applicantName = t('errNameRequired');
    }

    const cleanMobile = formData.mobileNumber.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      errs.mobileNumber = t('errMobileInvalid');
    }

    if (!formData.reason) {
      errs.reason = t('errReasonRequired');
    } else if (formData.reason === 'other' && formData.customReason.trim().length < 3) {
      errs.reason = t('errReasonRequired');
    }

    if (!formData.details.trim() || formData.details.trim().length < 5) {
      errs.details =
        language === 'mr'
          ? 'कृपया समस्येचे किमान ५ अक्षरांचे सविस्तर वर्णन लिहा.'
          : 'Please provide at least 5 characters describing your issue.';
    }

    if (!formData.location.trim() || formData.location.trim().length < 2) {
      errs.location = t('errLocationRequired');
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Synchronous double-click / multi-tap guard
    if (submitLockRef.current || isSubmitting) return;

    if (!isOnline) {
      navigate(`/appointment/${resolvedOffice}/unavailable`, { replace: true });
      return;
    }

    if (!validate()) return;

    // Compulsory permission check before submitting form
    if (!areCompulsoryPermissionsReady()) {
      const granted = await handleEnableCompulsoryAlerts();
      if (!granted) return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);

    try {
      const latestSub = pushSub || getStoredPushSubscription();
      const selectedReason = APPOINTMENT_REASONS.find((r) => r.value === formData.reason);
      const finalReason =
        formData.reason === 'other' && formData.customReason.trim()
          ? formData.customReason.trim()
          : selectedReason?.[language] || selectedReason?.mr || formData.reason;

      const talukaPrefix = language === 'mr' ? 'ता.' : 'Tal.';
      const combinedLocation = `${formData.location.trim()} (${talukaPrefix} ${formData.taluka})`;

      const newAppointment = await submitAppointment({
        applicantName: formData.applicantName.trim(),
        mobileNumber: formData.mobileNumber.replace(/\D/g, ''),
        reason: finalReason,
        category: formData.reason,
        details: formData.details.trim(),
        location: combinedLocation,
        taluka: formData.taluka,
        submissionLanguage: language,
        pushSubscription: latestSub || undefined,
        clientRequestId: clientRequestIdRef.current
      });

      const appId = newAppointment.appointmentId || newAppointment.id;
      if (latestSub && appId) {
        await appointmentService.subscribePush(appId, latestSub).catch(() => {});
      }

      const tokenParam = newAppointment.trackingToken
        ? `&token=${encodeURIComponent(newAppointment.trackingToken)}`
        : '';

      navigate(`/appointment/${resolvedOffice}/success?id=${encodeURIComponent(appId)}${tokenParam}`, {
        state: { appointment: newAppointment, alertsPreAuthorized: true },
        replace: true
      });
    } catch (err) {
      // Allow retry only on error
      submitLockRef.current = false;
      setIsSubmitting(false);

      if (err.code === 'OFFICE_OFFLINE' || err.status === 403) {
        navigate(`/appointment/${resolvedOffice}/unavailable`, { replace: true });
      } else {
        showToast(err.message || 'Unable to register appointment.', 'error');
      }
    }
  };

  const handleTrackSearch = async (e) => {
    e.preventDefault();
    const cleaned = trackId.trim().toUpperCase();
    if (!cleaned) return;

    setIsTracking(true);
    setTrackError('');
    setTrackResult(null);
    try {
      const res = await appointmentService.getPublicAppointmentStatus(cleaned);
      if (res && res.success) {
        setTrackClockOffsetMs(
          res.serverTime ? new Date(res.serverTime).getTime() - Date.now() : 0
        );
        setTrackResult(res);
      }
    } catch (err) {
      setTrackError(err.message || 'Appointment ID not found.');
    } finally {
      setIsTracking(false);
    }
  };

  const handleClear = () => {
    setFormData(initialForm);
    setErrors({});
    clientRequestIdRef.current = createClientRequestId();
  };

  const allPermissionsGranted = areCompulsoryPermissionsReady();

  if (!officeStatusLoaded) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-sm w-full text-center space-y-3 shadow-gov">
          <div className="w-8 h-8 border-2 border-gov-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs sm:text-sm font-medium text-slate-600">
            {language === 'mr' ? 'कार्यालय स्थिती तपासली जात आहे...' : 'Checking office availability...'}
          </p>
        </div>
      </div>
    );
  }

  const trackedCountdown =
    trackResult && trackResult.status === 'ACTIVE'
      ? computeClientWaitCountdown({
          queuePosition: trackResult.queuePosition,
          servingStartedAt: trackResult.servingStartedAt,
          slotDurationMinutes: trackResult.slotDurationMinutes || slotDuration,
          clockOffsetMs: trackClockOffsetMs
        })
      : null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between pb-safe">
      {/* Continuous Compulsory Permission Popup when permissions are not enabled */}
      <PermissionGateModal
        isOpen={needsPermissionGate}
        notifPermission={notifPermission}
        soundReady={soundReady}
        isRequesting={isRequestingPerm}
        onRequestPermissions={handleEnableCompulsoryAlerts}
        errorMessage={permissionError}
      />

      <div>
        <NetworkBanner />
        <ToastNotification />

        {/* Official Masthead Header */}
        <header className="bg-gov-900 text-white border-b-2 border-amber-500">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <ZpLogo size={40} className="rounded-full bg-white/10 p-0.5 flex-shrink-0" />
              <div className="min-w-0 leading-tight">
                <p className="text-[11px] font-medium text-amber-300 uppercase tracking-wider truncate">
                  {t('govSubtitle')}
                </p>
                <h1 className="text-sm sm:text-base font-bold text-white font-devanagari truncate">
                  {t('govTitle')} — {t('ceoOffice')}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0">
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${
                  isOnline
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                {isOnline ? t('officeOnline') : t('officeOffline')}
              </span>
              <LanguageSwitcher variant="dark" />
            </div>
          </div>
        </header>

        {/* Sub-navigation Tabs */}
        <div className="bg-white border-b border-slate-200">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setActiveTab('book')}
                className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'book'
                    ? 'border-gov-900 text-gov-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('tabBookToken')}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('track')}
                className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === 'track'
                    ? 'border-gov-900 text-gov-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t('tabTrackToken')}
              </button>
            </div>

            <div className="hidden md:flex items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                <span className="tabular-nums">
                  {slotDuration} {t('minutes')} / {language === 'mr' ? 'भेट' : 'slot'}
                </span>
              </span>
              {officeSettings.helpline && (
                <span className="flex items-center gap-1.5">
                  <PhoneCall className="w-3.5 h-3.5 text-slate-400" />
                  <span className="tabular-nums">{officeSettings.helpline}</span>
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'track' ? (
          <div className="max-w-xl mx-auto space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 shadow-gov p-5 sm:p-6 space-y-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 font-devanagari">
                  {t('tabTrackToken')}
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  {language === 'mr'
                    ? 'आपला नोंदणी क्रमांक प्रविष्ट करून थेट रांग क्रमांक व प्रतीक्षा वेळ पहा.'
                    : 'Enter your Appointment ID to view live queue position and remaining wait countdown.'}
                </p>
              </div>

              <form onSubmit={handleTrackSearch} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={trackId}
                    onChange={(e) => setTrackId(e.target.value.toUpperCase())}
                    placeholder={t('trackPlaceholder')}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm font-mono uppercase bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isTracking || !trackId.trim()}
                  className="px-5 py-2.5 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {isTracking ? '...' : t('trackBtn')}
                </button>
              </form>

              {trackError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{trackError}</span>
                </div>
              )}

              {trackResult && (
                <div className="border border-slate-200 rounded-xl overflow-hidden">
                  <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold block">
                        {t('appointmentIdLabel')}
                      </span>
                      <span className="font-mono font-bold text-gov-900 text-sm">
                        {trackResult.appointmentId}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold ${
                        trackResult.status === 'ACTIVE'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : trackResult.status === 'COMPLETED'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : trackResult.status === 'REJECTED'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {trackResult.status}
                    </span>
                  </div>

                  <div className="p-4 space-y-3 text-xs sm:text-sm">
                    {trackResult.status === 'ACTIVE' && (
                      <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-gov-50 border border-gov-200">
                        <div>
                          <span className="text-[11px] text-slate-500 block">{t('liveQueuePositionLabel')}</span>
                          <span className="text-2xl font-bold font-mono text-gov-900 tabular-nums">
                            #{trackResult.queuePosition}
                          </span>
                        </div>
                        <div>
                          <span className="text-[11px] text-slate-500 block">
                            {trackResult.queuePosition === 1
                              ? language === 'mr'
                                ? 'सध्याची स्थिती'
                                : 'Status'
                              : language === 'mr'
                              ? 'अंदाजित प्रतीक्षा'
                              : 'Wait Countdown'}
                          </span>
                          <span className="text-lg font-bold font-mono text-gov-900 tabular-nums">
                            {trackResult.queuePosition === 1
                              ? language === 'mr'
                                ? 'आता तुमचा नंबर'
                                : 'Your Turn Now'
                              : formatCountdownMMSS(trackedCountdown?.waitSeconds || 0)}
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">{t('reasonPurpose')}</span>
                        <span className="font-medium text-slate-800 text-right">{trackResult.reason}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100">
                        <span className="text-slate-500">{t('submissionTime')}</span>
                        <span className="font-medium text-slate-800">
                          {formatDateTime(trackResult.submittedAt, language)}
                        </span>
                      </div>
                      {trackResult.rejectionReason && (
                        <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 mt-2">
                          <span className="font-semibold block">{t('rejectionReason')}:</span>
                          <span>{trackResult.rejectionReason}</span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        navigate(`/appointment/${resolvedOffice}/success?id=${encodeURIComponent(trackResult.appointmentId)}`)
                      }
                      className="w-full py-2.5 rounded-lg border border-slate-300 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                    >
                      {language === 'mr' ? 'स्थिती पान उघडा →' : 'Open Live Status Page →'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Office Overview & Guidelines */}
            <aside className="lg:col-span-5 space-y-4">
              <div className="bg-white rounded-xl border border-slate-200 shadow-gov p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                    {t('acceptingAppointments')}
                  </span>
                  <span className="text-xs font-mono text-slate-500 tabular-nums">
                    {officeSettings.activeQueueCount ?? 0} {language === 'mr' ? 'प्रलंबित' : 'in queue'}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-devanagari leading-snug">
                    {t('publicFormTitle')}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-1.5">
                    {t('publicFormSubtitle')}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] font-medium text-slate-500 block">
                      {language === 'mr' ? 'प्रत्येक भेट कालावधी' : 'Slot Duration'}
                    </span>
                    <span className="text-sm font-bold text-gov-900 tabular-nums mt-0.5 block">
                      {slotDuration} {t('minutes')}
                    </span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80">
                    <span className="text-[11px] font-medium text-slate-500 block">
                      {language === 'mr' ? 'सध्या रांगेत' : 'Currently Waiting'}
                    </span>
                    <span className="text-sm font-bold text-gov-900 tabular-nums mt-0.5 block">
                      {officeSettings.activeQueueCount ?? 0} {language === 'mr' ? 'नागरिक' : 'visitors'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {language === 'mr' ? 'नागरिकांसाठी सूचना' : 'Instructions'}
                  </h3>
                  <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>
                        {language === 'mr'
                          ? 'अर्ज सादर करण्यापूर्वी नोटिफिकेशन व अलर्ट ध्वनी परवानगी अनिवार्य आहे.'
                          : 'Notification and alert sound permission is compulsory before submitting.'}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>
                        {language === 'mr'
                          ? 'आपला रांग क्रमांक आल्यावर अलर्ट ध्वनी वाजेल आणि मोबाईलवर नोटिफिकेशन येईल.'
                          : 'When your turn arrives, a looping sound alert and OS notification will alert you automatically.'}
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>
                        {language === 'mr'
                          ? 'संबंधित निवेदन व आवश्यक कागदपत्रे भेटीच्या वेळी सोबत ठेवावीत.'
                          : 'Please carry relevant applications and supporting documents during your visit.'}
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="pt-3 border-t border-slate-100 text-xs text-slate-500 space-y-0.5">
                  <p className="font-semibold text-slate-700">
                    {language === 'mr' ? 'कार्यालय पत्ता' : 'Office Address'}
                  </p>
                  <p>
                    {language === 'mr'
                      ? 'जिल्हा परिषद प्रशासकीय भवन, स्टेशन रोड, नांदेड - ४३१६०१'
                      : 'Zilla Parishad Administrative Building, Station Road, Nanded - 431601'}
                  </p>
                </div>
              </div>
            </aside>

            {/* Right Column: Registration Form */}
            <section className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="bg-white rounded-xl border border-slate-200 shadow-gov p-5 sm:p-6 space-y-4"
              >
                <div className="border-b border-slate-100 pb-3.5">
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {language === 'mr' ? 'अर्जदाराचा तपशील' : 'Applicant Information'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {language === 'mr'
                      ? 'कृपया सर्व आवश्यक (*) माहिती अचूक भरा.'
                      : 'All fields marked with * are mandatory.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t('fullNameLabel')}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={formData.applicantName}
                        onChange={(e) => {
                          setFormData({ ...formData, applicantName: e.target.value });
                          if (errors.applicantName) setErrors({ ...errors, applicantName: null });
                        }}
                        placeholder={t('fullNamePlaceholder')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-white border rounded-lg outline-none transition-colors ${
                          errors.applicantName
                            ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                            : 'border-slate-300 focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700'
                        }`}
                      />
                    </div>
                    {errors.applicantName && (
                      <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{errors.applicantName}</span>
                      </p>
                    )}
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t('mobileLabel')}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        inputMode="numeric"
                        maxLength={10}
                        value={formData.mobileNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          setFormData({ ...formData, mobileNumber: val });
                          if (errors.mobileNumber) setErrors({ ...errors, mobileNumber: null });
                        }}
                        placeholder={t('mobilePlaceholder')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm font-mono bg-white border rounded-lg outline-none transition-colors ${
                          errors.mobileNumber
                            ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                            : 'border-slate-300 focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700'
                        }`}
                      />
                    </div>
                    {errors.mobileNumber && (
                      <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{errors.mobileNumber}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Subject / Reason */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('reasonLabel')}
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      required
                      value={formData.reason}
                      onChange={(e) => {
                        setFormData({ ...formData, reason: e.target.value });
                        if (errors.reason) setErrors({ ...errors, reason: null });
                      }}
                      className={`w-full pl-9 pr-4 py-2.5 text-sm bg-white border rounded-lg outline-none transition-colors cursor-pointer ${
                        errors.reason
                          ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                          : 'border-slate-300 focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700'
                      }`}
                    >
                      <option value="">{t('reasonPlaceholder')}</option>
                      {APPOINTMENT_REASONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r[language] || r.mr}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errors.reason && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{errors.reason}</span>
                    </p>
                  )}

                  {formData.reason === 'other' && (
                    <input
                      type="text"
                      value={formData.customReason}
                      onChange={(e) => {
                        setFormData({ ...formData, customReason: e.target.value });
                        if (errors.reason) setErrors({ ...errors, reason: null });
                      }}
                      placeholder={
                        language === 'mr'
                          ? 'कृपया भेटीचा विषय थोडक्यात लिहा'
                          : 'Specify your subject briefly'
                      }
                      className="mt-2 w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none"
                    />
                  )}
                </div>

                {/* Issue Details */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t('detailsLabel')}
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={5}
                    value={formData.details}
                    onChange={(e) => {
                      setFormData({ ...formData, details: e.target.value });
                      if (errors.details) setErrors({ ...errors, details: null });
                    }}
                    placeholder={t('detailsPlaceholder')}
                    className={`w-full p-3 text-sm bg-white border rounded-lg outline-none transition-colors ${
                      errors.details
                        ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                        : 'border-slate-300 focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700'
                    }`}
                  />
                  {errors.details && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{errors.details}</span>
                    </p>
                  )}
                </div>

                {/* Location & Taluka */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t('locationLabel')}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={formData.location}
                        onChange={(e) => {
                          setFormData({ ...formData, location: e.target.value });
                          if (errors.location) setErrors({ ...errors, location: null });
                        }}
                        placeholder={t('locationPlaceholder')}
                        className={`w-full pl-9 pr-3 py-2.5 text-sm bg-white border rounded-lg outline-none transition-colors ${
                          errors.location
                            ? 'border-rose-400 focus:ring-2 focus:ring-rose-500/20'
                            : 'border-slate-300 focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700'
                        }`}
                      />
                    </div>
                    {errors.location && (
                      <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{errors.location}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t('talukaSelectLabel')}
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <select
                        value={formData.taluka}
                        onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                        className="w-full pl-9 pr-4 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none cursor-pointer"
                      >
                        {NANDED_TALUKAS.map((item) => (
                          <option key={item.value} value={item.value}>
                            {item.en}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Permission Status Bar */}
                <div
                  className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    allPermissionsGranted
                      ? 'bg-emerald-50/60 border-emerald-200'
                      : 'bg-amber-50/70 border-amber-300'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <BellRing
                      className={`w-4 h-4 flex-shrink-0 mt-0.5 ${
                        allPermissionsGranted ? 'text-emerald-700' : 'text-amber-800'
                      }`}
                    />
                    <div className="text-xs">
                      <p className="font-semibold text-slate-900">
                        {allPermissionsGranted
                          ? language === 'mr'
                            ? 'नोटिफिकेशन व अलर्ट ध्वनी परवानगी सक्रिय आहे'
                            : 'Notifications & Alert Sound Enabled'
                          : language === 'mr'
                          ? 'नोटिफिकेशन व अलर्ट ध्वनी परवानगी आवश्यक आहे'
                          : 'Notification & Alert Sound Permission Required'}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {pushSub
                          ? language === 'mr'
                            ? 'बॅकग्राउंड पुश अलर्ट तयार'
                            : 'Background push ready'
                          : language === 'mr'
                          ? 'अर्ज सादर करण्यापूर्वी परवानगी द्या'
                          : 'Grant permission before submitting'}
                      </p>
                    </div>
                  </div>

                  {!allPermissionsGranted && (
                    <button
                      type="button"
                      disabled={isRequestingPerm}
                      onClick={handleEnableCompulsoryAlerts}
                      className="px-3.5 py-2 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{language === 'mr' ? 'परवानगी द्या' : 'Allow Alerts'}</span>
                    </button>
                  )}
                </div>

                {permissionError && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start gap-2">
                    <ShieldAlert className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    <span>{permissionError}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting || !isNetworkOnline || !allPermissionsGranted}
                    className="w-full sm:flex-1 py-3 px-5 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isSubmitting ? t('submitting') : t('btnSubmitAppointment')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleClear}
                    className="w-full sm:w-auto py-3 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-50 text-slate-600 text-sm font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t('btnClearForm')}</span>
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white py-3.5 px-4 text-center text-xs text-slate-500">
        {language === 'mr'
          ? 'जिल्हा परिषद नांदेड • अधिकृत ई-भेट व डिजिटल रांग प्रणाली'
          : 'Zilla Parishad Nanded • Official Digital Appointment & Queue System'}
      </footer>
    </div>
  );
};
