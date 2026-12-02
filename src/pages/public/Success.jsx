import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowLeft,
  Printer,
  Copy,
  Check,
  RefreshCw,
  XCircle,
  Volume2,
  VolumeX,
  BellRing,
  CalendarClock
} from 'lucide-react';
import { ZpLogo } from '../../components/common/ZpLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { ToastNotification } from '../../components/common/ToastNotification';
import { PermissionGateModal } from '../../components/common/PermissionGateModal';
import { useLanguage } from '../../context/LanguageContext';
import {
  formatDateTime,
  formatCountdownMMSS,
  computeClientWaitCountdown
} from '../../utils/timeUtils';
import { socket, appointmentService } from '../../api';
import {
  getNotificationPermissionState,
  isAudioUnlocked,
  areCompulsoryPermissionsReady,
  requestCompulsoryPermissions,
  startLoopingAlertAudio,
  stopLoopingAlertAudio,
  showTurnOsNotification,
  subscribeToWebPush
} from '../../utils/alertHelper';

export const Success = () => {
  const { officeCode } = useParams();
  const resolvedOffice = officeCode || 'zp-ceo-nanded';
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { t, language } = useLanguage();

  const stateAppointment = location.state?.appointment || null;
  const appointmentId =
    searchParams.get('id') || stateAppointment?.appointmentId || stateAppointment?.id;
  const trackingToken = searchParams.get('token') || stateAppointment?.trackingToken || '';
  const urlTurnAlert = searchParams.get('turnAlert') === '1';

  const [fetchedApp, setFetchedApp] = useState(stateAppointment);
  const [isFetching, setIsFetching] = useState(!stateAppointment && Boolean(appointmentId));
  const [copied, setCopied] = useState(false);

  // Server clock offset for exact reverse countdown
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [tickNow, setTickNow] = useState(() => Date.now());

  // Alert, Permissions & Turn Popup State
  const [notifPermission, setNotifPermission] = useState(() => getNotificationPermissionState());
  const [soundReady, setSoundReady] = useState(() => isAudioUnlocked());
  const [permissionError, setPermissionError] = useState('');
  const [isRequestingPerm, setIsRequestingPerm] = useState(false);

  const [isAlertPlaying, setIsAlertPlaying] = useState(false);
  const [isMutedByUser, setIsMutedByUser] = useState(false);
  const [showTurnPopup, setShowTurnPopup] = useState(false);
  const [alertNeedsTap, setAlertNeedsTap] = useState(false);
  const hasSentTurnOsNotifRef = useRef(false);

  const fetchLatestStatus = useCallback(async () => {
    if (!appointmentId) return;
    try {
      const res = await appointmentService.getPublicAppointmentStatus(appointmentId, trackingToken);
      if (res && res.success) {
        if (res.serverTime) {
          setClockOffsetMs(new Date(res.serverTime).getTime() - Date.now());
        }
        setFetchedApp((prev) => ({
          ...(prev || {}),
          ...res,
          id: res.appointmentId || res.id
        }));
      }
    } catch {
      // Keep current view if transient network error
    } finally {
      setIsFetching(false);
    }
  }, [appointmentId, trackingToken]);

  // Attach Web Push subscription if permission is granted
  useEffect(() => {
    if (!appointmentId) return;
    if (getNotificationPermissionState() === 'granted') {
      subscribeToWebPush(appointmentService).then((sub) => {
        if (sub && sub.endpoint) {
          appointmentService.subscribePush(appointmentId, sub).catch(() => { });
        }
      });
    }
  }, [appointmentId]);

  const triggerTurnAlarmAndNotification = useCallback(
    async (appData) => {
      if (isMutedByUser) return;

      setShowTurnPopup(true);
      const started = await startLoopingAlertAudio(() => {
        // Automatically called after 2 minutes when alert stops
        setIsAlertPlaying(false);
      });

      if (started) {
        setIsAlertPlaying(true);
        setAlertNeedsTap(false);
      } else {
        setAlertNeedsTap(true);
      }

      if (!hasSentTurnOsNotifRef.current) {
        hasSentTurnOsNotifRef.current = true;
        await showTurnOsNotification({
          appointmentId: appData?.appointmentId || appointmentId,
          type: 'YOUR_TURN',
          title: 'आपला भेट क्रमांक आला आहे! (Your Turn Now)',
          body: `${appData?.appointmentId || appointmentId} — कृपया मुख्य कार्यकारी अधिकारी (CEO) कार्यालयात यावे.`,
          url: `/appointment/${resolvedOffice}/success?id=${encodeURIComponent(
            appData?.appointmentId || appointmentId
          )}&turnAlert=1`,
          requireInteraction: true
        });
      }
    },
    [isMutedByUser, appointmentId, resolvedOffice]
  );

  // Listen to Service Worker push messages + Socket.IO + 5s polling
  useEffect(() => {
    if (!appointmentId) return;

    const initialTimer = setTimeout(() => {
      fetchLatestStatus();
    }, 0);
    socket.emit('subscribe:appointment', { appointmentId });

    const handlePositionUpdate = (update) => {
      if (update && (update.appointmentId === appointmentId || update.id === appointmentId)) {
        if (update.serverTime) {
          setClockOffsetMs(new Date(update.serverTime).getTime() - Date.now());
        }
        setFetchedApp((prev) => ({
          ...(prev || {}),
          ...update,
          queuePosition: update.queuePosition,
          currentQueuePosition: update.queuePosition
        }));
      }
    };

    const handleYourTurn = (turnData) => {
      if (turnData && turnData.appointmentId === appointmentId) {
        triggerTurnAlarmAndNotification(turnData);
      }
    };

    const handleSwMessage = (event) => {
      if (event.data?.type === 'ZP_PUSH_RECEIVED') {
        const payload = event.data.payload;
        if (payload?.appointmentId === appointmentId) {
          fetchLatestStatus();
          if (payload.type === 'YOUR_TURN') {
            triggerTurnAlarmAndNotification(payload);
          }
        }
      } else if (event.data?.type === 'ZP_NOTIFICATION_CLICKED') {
        fetchLatestStatus();
      }
    };

    socket.on('appointment:positionUpdated', handlePositionUpdate);
    socket.on('appointment:timeUpdated', handlePositionUpdate);
    socket.on('appointment:yourTurn', handleYourTurn);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    const poll = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      fetchLatestStatus();
    }, 5000);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(poll);
      socket.off('appointment:positionUpdated', handlePositionUpdate);
      socket.off('appointment:timeUpdated', handlePositionUpdate);
      socket.off('appointment:yourTurn', handleYourTurn);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
      stopLoopingAlertAudio();
    };
  }, [appointmentId, fetchLatestStatus, triggerTurnAlarmAndNotification]);

  const liveAppointment = fetchedApp;
  const status = liveAppointment?.status || 'ACTIVE';
  const isCompleted = status === 'COMPLETED';
  const isRescheduled = status === 'RESCHEDULED';
  const isExpired = status === 'EXPIRED';
  const isActive = status === 'ACTIVE';
  const isTurnNow = isActive && (liveAppointment?.queuePosition === 1 || urlTurnAlert);

  // 1-second tick for live reverse countdown while active
  useEffect(() => {
    if (!isActive) return;
    const ticker = setInterval(() => {
      setTickNow(Date.now());
    }, 1000);
    return () => clearInterval(ticker);
  }, [isActive]);

  // Start fast 2-min alert loop when Token #1 is active; stop immediately when appointment ends
  useEffect(() => {
    if (!isActive) {
      stopLoopingAlertAudio();
      const resetTimer = setTimeout(() => {
        setIsAlertPlaying(false);
        setAlertNeedsTap(false);
        setShowTurnPopup(false);
      }, 0);
      return () => clearTimeout(resetTimer);
    }

    if (isTurnNow && !isMutedByUser) {
      const alarmTimer = setTimeout(() => {
        triggerTurnAlarmAndNotification(liveAppointment);
      }, 0);
      return () => clearTimeout(alarmTimer);
    }
  }, [isActive, isTurnNow, isMutedByUser, liveAppointment, triggerTurnAlarmAndNotification]);

  const handleRequestPermissions = async () => {
    if (isRequestingPerm) return;
    setIsRequestingPerm(true);
    setPermissionError('');
    try {
      const result = await requestCompulsoryPermissions(appointmentService);
      setNotifPermission(result.permission);
      setSoundReady(Boolean(result.audioUnlocked));
      if (result.subscription && appointmentId) {
        await appointmentService.subscribePush(appointmentId, result.subscription).catch(() => { });
      }
      if (!result.ok) {
        setPermissionError(
          result.permission === 'denied'
            ? language === 'mr'
              ? 'नोटिफिकेशन ब्लॉक आहेत. कृपया Site Settings मधून Allow करा.'
              : 'Notifications are blocked. Please allow Notifications in Site Settings.'
            : language === 'mr'
              ? 'कृपया सूचना व ध्वनी परवानगी द्या.'
              : 'Please allow notifications and alert sound.'
        );
      } else if (isTurnNow && !isMutedByUser) {
        await triggerTurnAlarmAndNotification(liveAppointment);
      }
    } finally {
      setIsRequestingPerm(false);
    }
  };

  const handleMuteAlert = () => {
    stopLoopingAlertAudio();
    setIsAlertPlaying(false);
    setAlertNeedsTap(false);
    setIsMutedByUser(true);
  };

  const handleUnmuteAlert = async () => {
    setIsMutedByUser(false);
    const started = await startLoopingAlertAudio(() => setIsAlertPlaying(false));
    setIsAlertPlaying(started);
  };

  const handleCloseTurnPopup = () => {
    handleMuteAlert();
    setShowTurnPopup(false);
  };

  const handleCopyId = async () => {
    const idText = liveAppointment?.appointmentId || liveAppointment?.id;
    if (!idText) return;
    try {
      await navigator.clipboard.writeText(idText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard write unavailable
    }
  };

  if (isFetching) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-sm w-full text-center space-y-3 shadow-gov">
          <div className="w-7 h-7 border-2 border-gov-900 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-600">
            {language === 'mr' ? 'टोकन तपशील लोड होत आहेत...' : 'Loading appointment status...'}
          </p>
        </div>
      </div>
    );
  }

  if (!liveAppointment) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-xl border border-slate-200 text-center space-y-4 max-w-sm w-full shadow-gov">
          <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold text-slate-700">
            {language === 'mr' ? 'नोंदणी तपशील सापडले नाहीत.' : 'Appointment details not found.'}
          </p>
          <button
            type="button"
            onClick={() => navigate(`/appointment/${resolvedOffice}`)}
            className="w-full py-2.5 bg-gov-900 text-white rounded-lg text-sm font-semibold cursor-pointer"
          >
            {t('btnBackHome')}
          </button>
        </div>
      </div>
    );
  }

  const displayId = liveAppointment.appointmentId || liveAppointment.id;

  // DEDICATED TERMINAL / COMPLETED SCREEN (Never displays active queue token number!)
  if (!isActive) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-between pb-safe">
        <div>
          <ToastNotification />
          <header className="no-print bg-gov-900 text-white border-b-2 border-amber-500">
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
          <div className="max-w-lg w-full bg-white rounded-xl border border-slate-200 shadow-gov overflow-hidden">
            <div
              className={`px-6 py-6 text-center space-y-3 border-b ${isCompleted
                ? 'bg-emerald-50/70 border-emerald-200'
                : isRescheduled
                  ? 'bg-amber-50/70 border-amber-200'
                  : isExpired
                    ? 'bg-slate-100 border-slate-200'
                    : 'bg-rose-50/70 border-rose-200'
                }`}
            >
              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto border ${isCompleted
                  ? 'bg-emerald-100 border-emerald-200 text-emerald-700'
                  : isRescheduled
                    ? 'bg-amber-100 border-amber-200 text-amber-800'
                    : isExpired
                      ? 'bg-slate-200 border-slate-300 text-slate-700'
                      : 'bg-rose-100 border-rose-200 text-rose-700'
                  }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-7 h-7" />
                ) : isRescheduled ? (
                  <CalendarClock className="w-7 h-7" />
                ) : isExpired ? (
                  <Clock className="w-7 h-7" />
                ) : (
                  <XCircle className="w-7 h-7" />
                )}
              </div>

              <div className="space-y-1">
                <span className="inline-block font-mono text-xs font-semibold px-2.5 py-0.5 rounded bg-white border border-slate-300 text-slate-700">
                  {displayId}
                </span>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 font-devanagari pt-1">
                  {isCompleted
                    ? language === 'mr'
                      ? 'भेट पूर्ण झाली आहे'
                      : 'Appointment Completed'
                    : isRescheduled
                      ? language === 'mr'
                        ? 'भेट उद्यासाठी पुनर्नियोजित केली आहे'
                        : 'Appointment Rescheduled'
                      : isExpired
                        ? language === 'mr'
                          ? 'भेटीची वेळ / दिवस समाप्त झाला'
                          : 'Appointment Session Ended'
                        : language === 'mr'
                          ? 'भेट विनंती नाकारण्यात आली'
                          : 'Appointment Rejected'}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {isCompleted
                    ? language === 'mr'
                      ? 'आपली मुख्य कार्यकारी अधिकारी कार्यालयातील भेट यशस्वीरित्या पूर्ण झाली आहे. धन्यवाद.'
                      : 'Your meeting with the CEO Office has been marked as completed. Thank you for visiting.'
                    : isRescheduled
                      ? `${liveAppointment.rescheduledToDate ? `${liveAppointment.rescheduledToDate} • ` : ''}${liveAppointment.rescheduleMessage || ''
                      }`
                      : liveAppointment.rejectionReason ||
                      (language === 'mr'
                        ? 'सदर भेट सत्र समाप्त झाले आहे.'
                        : 'This appointment session has ended.')}
                </p>
              </div>
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div className="rounded-lg border border-slate-200 divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">{t('applicantName')}</span>
                  <span className="font-semibold text-slate-900 text-right font-devanagari">
                    {liveAppointment.applicantName}
                  </span>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">{t('reasonPurpose')}</span>
                  <span className="font-medium text-slate-800 text-right">{liveAppointment.reason}</span>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">{t('finalStatus')}</span>
                  <span className="font-semibold text-slate-900">{status}</span>
                </div>
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">
                    {language === 'mr' ? 'निर्णय वेळ' : 'Resolved At'}
                  </span>
                  <span className="font-medium text-slate-800 tabular-nums text-right">
                    {formatDateTime(
                      liveAppointment.completedAt ||
                      liveAppointment.rejectedAt ||
                      liveAppointment.rescheduledAt ||
                      liveAppointment.expiredAt,
                      language
                    )}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate(`/appointment/${resolvedOffice}`)}
                className="w-full py-2.5 px-4 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t('btnBackHome')}</span>
              </button>
            </div>
          </div>
        </main>

        <footer className="no-print border-t border-slate-200 bg-white py-3.5 px-4 text-center text-xs text-slate-500">
          {language === 'mr'
            ? 'जिल्हा परिषद नांदेड • अधिकृत ई-भेट प्रणाली'
            : 'Zilla Parishad Nanded • Official Digital Appointment System'}
        </footer>
      </div>
    );
  }

  // Live reverse countdown calculation for active users
  const queuePos = Number(liveAppointment.queuePosition || 1);
  const slotMins = Number(liveAppointment.slotDurationMinutes || 15);
  // Keep tickNow referenced so React recalculates live countdown every second
  void tickNow;
  const waitInfo = computeClientWaitCountdown({
    queuePosition: queuePos,
    servingStartedAt: liveAppointment.servingStartedAt,
    slotDurationMinutes: slotMins,
    clockOffsetMs
  });

  const permissionsMissing = !areCompulsoryPermissionsReady();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between pb-safe">
      {/* Continuous Compulsory Permission Gate if permissions not enabled (e.g., reopened tab) */}
      <PermissionGateModal
        isOpen={permissionsMissing && !showTurnPopup}
        notifPermission={notifPermission}
        soundReady={soundReady}
        isRequesting={isRequestingPerm}
        onRequestPermissions={handleRequestPermissions}
        errorMessage={permissionError}
      />

      {/* Turn Arrived Popup Modal with Mute / Stop Option */}
      {showTurnPopup && isTurnNow && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-[2px]">
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white rounded-xl max-w-md w-full border-2 border-emerald-600 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 bg-emerald-700 text-white flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-white/15 flex-shrink-0">
                <BellRing className="w-6 h-6 text-amber-300" />
              </div>
              <div>
                <h2 className="text-base font-bold font-devanagari">
                  {language === 'mr'
                    ? 'आपला भेट क्रमांक आला आहे!'
                    : 'Your Turn Has Arrived!'}
                </h2>
                <p className="text-xs text-emerald-100">
                  {displayId} • {language === 'mr' ? 'टोकन #1' : 'Token #1'}
                </p>
              </div>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                {language === 'mr'
                  ? 'कृपया तात्काळ मुख्य कार्यकारी अधिकारी (CEO) कार्यालयात प्रवेश करा आणि आपला टोकन क्रमांक दाखवा.'
                  : 'Please proceed immediately to the CEO Office cabin and present your Appointment ID.'}
              </p>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">
                  {isAlertPlaying
                    ? language === 'mr'
                      ? 'अलर्ट ध्वनी सुरू आहे (२ मिनिटांपर्यंत)...'
                      : 'Alert sound playing (auto-stops after 2 min)...'
                    : isMutedByUser
                      ? language === 'mr'
                        ? 'अलर्ट ध्वनी म्यूट केला आहे'
                        : 'Alert sound is muted'
                      : alertNeedsTap
                        ? language === 'mr'
                          ? 'ध्वनी ऐकण्यासाठी Unmute दाबा'
                          : 'Tap Play Sound to hear alert'
                        : language === 'mr'
                          ? 'अलर्ट ध्वनी थांबला आहे'
                          : 'Alert sound stopped'}
                </span>

                {isAlertPlaying ? (
                  <button
                    type="button"
                    onClick={handleMuteAlert}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-semibold cursor-pointer"
                  >
                    <VolumeX className="w-3.5 h-3.5" />
                    <span>{language === 'mr' ? 'म्यूट करा (Mute)' : 'Mute'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleUnmuteAlert}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-gov-900 hover:bg-gov-800 text-white font-semibold cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{language === 'mr' ? 'ध्वनी सुरू करा' : 'Play Sound'}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleCloseTurnPopup}
                className="w-full py-2.5 px-4 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {language === 'mr' ? 'मी कार्यालयात येत आहे (Close & Mute)' : 'On My Way (Mute & Close)'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div>
        <ToastNotification />

        <header className="no-print bg-gov-900 text-white border-b-2 border-amber-500">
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

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-4">
        {/* Inline Turn Alert Bar with Mute control */}
        {isTurnNow && (
          <div className="no-print bg-emerald-700 text-white rounded-xl p-4 border border-emerald-600 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <BellRing className="w-5 h-5 text-amber-300 flex-shrink-0 mt-0.5" />
              <div>
                <h2 className="text-sm sm:text-base font-bold font-devanagari">
                  {language === 'mr'
                    ? 'आपला भेट क्रमांक आला आहे! कृपया आता सीईओ कार्यालयात यावे.'
                    : 'Your Turn Has Arrived! Please enter the CEO Office now.'}
                </h2>
                <p className="text-xs text-emerald-100 mt-0.5">
                  {isAlertPlaying
                    ? language === 'mr'
                      ? 'अलर्ट ध्वनी सुरू आहे (कमाल २ मिनिटे)'
                      : 'Alert sound looping (auto-stops after 2 min)'
                    : language === 'mr'
                      ? 'कृपया प्रवेशद्वारावर आपला टोकन क्रमांक दाखवा.'
                      : 'Please present your Appointment ID at the office desk.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {isAlertPlaying ? (
                <button
                  type="button"
                  onClick={handleMuteAlert}
                  className="px-4 py-2 rounded-lg bg-white hover:bg-slate-100 text-emerald-900 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <VolumeX className="w-4 h-4" />
                  <span>{language === 'mr' ? 'म्यूट करा (Mute)' : 'Mute Alert'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleUnmuteAlert}
                  className="px-3.5 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-gov-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>{language === 'mr' ? 'अलर्ट वाजवा' : 'Play Alert'}</span>
                </button>
              )}
            </div>
          </div>
        )}

        <div className="print-clean bg-white rounded-xl border border-slate-200 shadow-gov overflow-hidden">
          <div className="px-5 sm:px-7 py-5 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg border bg-emerald-50 border-emerald-200 text-emerald-700">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-bold text-slate-900 font-devanagari">
                  {t('successTitle')}
                </h1>
                <p className="text-xs text-slate-600 mt-0.5">
                  {language === 'mr' ? t('successMarathiMsg') : t('successEnglishMsg')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center">
              <span className="font-mono text-sm font-bold text-gov-900 bg-white border border-slate-300 px-3 py-1.5 rounded-lg tabular-nums">
                {displayId}
              </span>
              <button
                type="button"
                onClick={handleCopyId}
                title="Copy Appointment ID"
                className="no-print p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-5 space-y-4">
              <div className="bg-gov-900 text-white rounded-xl p-5 border border-gov-800 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-medium">{t('liveQueuePositionLabel')}</span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    LIVE
                  </span>
                </div>

                <div className="py-2 text-center border-y border-gov-800">
                  <div className="text-5xl font-bold font-mono text-amber-400 tabular-nums">
                    #{queuePos}
                  </div>
                </div>

                {/* Live Reverse Countdown (No From-To clock range!) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-amber-400" />
                      <span>
                        {queuePos === 1
                          ? language === 'mr'
                            ? 'सध्याची स्थिती'
                            : 'Current Status'
                          : language === 'mr'
                            ? 'अंदाजित प्रतीक्षा वेळ'
                            : 'Waiting Countdown'}
                      </span>
                    </span>
                    <span className="font-mono font-bold text-lg text-white tabular-nums">
                      {queuePos === 1
                        ? language === 'mr'
                          ? 'आता तुमचा नंबर'
                          : 'YOUR TURN'
                        : formatCountdownMMSS(waitInfo.waitSeconds)}
                    </span>
                  </div>

                  {waitInfo.overtimeMinutes > 0 && queuePos > 1 && (
                    <p className="text-[11px] text-amber-300 text-right">
                      {language === 'mr'
                        ? `सध्याची भेट लांबल्यामुळे +${waitInfo.overtimeMinutes} मि. वाढवली आहे`
                        : `+${waitInfo.overtimeMinutes} min added (current meeting in progress)`}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={fetchLatestStatus}
                className="no-print w-full py-2.5 px-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
                <span>{language === 'mr' ? 'आत्ताच रांग स्थिती तपासा' : 'Refresh Queue Status'}</span>
              </button>
            </div>

            <div className="md:col-span-7 space-y-4">
              <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 text-xs sm:text-sm">
                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">{t('applicantName')}</span>
                  <span className="font-semibold text-slate-900 text-right font-devanagari">
                    {liveAppointment.applicantName}
                  </span>
                </div>

                {liveAppointment.mobileNumber && (
                  <div className="px-4 py-2.5 flex justify-between gap-4">
                    <span className="text-slate-500">{t('mobileNumber')}</span>
                    <span className="font-mono font-medium text-slate-900 tabular-nums">
                      {liveAppointment.mobileNumber}
                    </span>
                  </div>
                )}

                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500 flex-shrink-0">{t('reasonPurpose')}</span>
                  <span className="font-medium text-slate-900 text-right">{liveAppointment.reason}</span>
                </div>

                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500 flex-shrink-0">{t('sourceLocation')}</span>
                  <span className="font-medium text-slate-900 text-right">{liveAppointment.location}</span>
                </div>

                <div className="px-4 py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500 flex-shrink-0">{t('submissionTime')}</span>
                  <span className="font-medium text-slate-900 text-right tabular-nums">
                    {formatDateTime(liveAppointment.submittedAt, language)}
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-amber-50/70 rounded-lg border border-amber-200 text-xs text-amber-950 space-y-1">
                <p className="font-semibold flex items-center gap-1.5 text-amber-900">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{language === 'mr' ? 'महत्त्वाची सूचना' : 'Important Notice'}</span>
                </p>
                <p className="leading-relaxed">
                  {language === 'mr'
                    ? `प्रत्येक भेटीसाठी अंदाजे ${slotMins} मिनिटे राखीव आहेत. आधीची भेट पूर्ण होताच आपला नंबर व काउंटडाऊन आपोआप अपडेट होईल.`
                    : `Each visit is allocated ${slotMins} minutes. Your queue position and countdown update automatically as preceding visits finish.`}
                </p>
              </div>

              <div className="no-print flex flex-col sm:flex-row items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full sm:flex-1 py-2.5 px-4 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{language === 'mr' ? 'टोकन पावती प्रिंट / सेव्ह करा' : 'Print / Save Pass'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/appointment/${resolvedOffice}`)}
                  className="w-full sm:w-auto py-2.5 px-4 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t('btnBackHome')}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="no-print border-t border-slate-200 bg-white py-3.5 px-4 text-center text-xs text-slate-500">
        {language === 'mr'
          ? 'जिल्हा परिषद नांदेड • टोकन क्रमांक प्रत्यक्ष पडताळणीसाठी सोबत बाळगा'
          : 'Zilla Parishad Nanded • Retain your Appointment ID for verification at the office desk'}
      </footer>
    </div>
  );
};
