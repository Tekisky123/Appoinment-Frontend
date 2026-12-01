import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  ArrowLeft,
  Printer,
  CalendarClock,
  XCircle,
  BellRing,
  Volume2,
  RefreshCw,
  AlertCircle,
  Timer
} from 'lucide-react';
import { PublicGovHeader } from '../../components/common/GovHeader';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { formatDateTime, getAppointmentDisplayTime, parseTimeToMinutes, TIMEZONE } from '../../utils/timeUtils';
import { socket, appointmentService } from '../../api';
import { playTurnAlertSound, playTestAlertSound, unlockAudioContext } from '../../utils/alertSound';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function getSecondsUntilISTTime(timeStr) {
  const targetMin = parseTimeToMinutes(timeStr);
  if (isNaN(targetMin)) return null;

  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE,
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false
  }).formatToParts(now);

  const h = parseInt(parts.find((p) => p.type === 'hour')?.value || '0', 10);
  const m = parseInt(parts.find((p) => p.type === 'minute')?.value || '0', 10);
  const s = parseInt(parts.find((p) => p.type === 'second')?.value || '0', 10);

  const currentSec = h * 3600 + m * 60 + s;
  const targetSec = targetMin * 60;
  return Math.max(0, targetSec - currentSec);
}

function formatCountdown(totalSeconds) {
  if (totalSeconds === null || totalSeconds === undefined) return '--:--';
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export const Success = () => {
  const { officeCode } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const { activeQueue, history, slotDuration, showToast } = useQueue();
  const { t, language } = useLanguage();

  const savedLocal = React.useMemo(() => {
    try {
      const raw = localStorage.getItem('zp_active_appointment');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const appointmentId =
    searchParams.get('id') ||
    location.state?.appointment?.id ||
    savedLocal?.appointmentId;

  const trackingToken =
    searchParams.get('token') ||
    location.state?.appointment?.trackingToken ||
    (savedLocal?.appointmentId === appointmentId ? savedLocal?.trackingToken : '');

  const [fetchedApp, setFetchedApp] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(new Date());
  const [pushEnabled, setPushEnabled] = useState(
    typeof Notification !== 'undefined' && Notification.permission === 'granted'
  );
  const [soundUnlocked, setSoundUnlocked] = useState(false);
  const [isSubscribingPush, setIsSubscribingPush] = useState(false);

  const alertedKeysRef = useRef(new Set());

  const liveAppointment =
    activeQueue.find((item) => item.id === appointmentId || item.appointmentId === appointmentId) ||
    history.find((item) => item.id === appointmentId || item.appointmentId === appointmentId) ||
    fetchedApp ||
    location.state?.appointment ||
    null;

  const isCompleted = liveAppointment?.status === 'COMPLETED';
  const isRejected = liveAppointment?.status === 'REJECTED';
  const isRescheduled = liveAppointment?.status === 'RESCHEDULED';
  const isActive = !isCompleted && !isRejected && !isRescheduled && !!liveAppointment;
  const currentPos = liveAppointment?.queuePosition ?? liveAppointment?.currentQueuePosition;
  const isMyTurnNow = isActive && (currentPos === 1 || remainingSeconds === 0);

  // Trigger Turn Alert Sound + Vibration + Local Notification safely once per turn trigger
  const triggerLocalTurnAlert = useCallback(
    async (triggerReason = 'turn') => {
      if (!appointmentId) return;
      const key = `${appointmentId}_${triggerReason}`;
      if (alertedKeysRef.current.has(key)) return;
      alertedKeysRef.current.add(key);

      await playTurnAlertSound(3);
      showToast(
        language === 'mr'
          ? 'आपला भेट क्रमांक आला आहे! कृपया सीईओ कार्यालयात यावे.'
          : 'Your turn for appointment has arrived! Please proceed to CEO Office.',
        'success'
      );

      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        try {
          if (navigator.serviceWorker && navigator.serviceWorker.controller) {
            const reg = await navigator.serviceWorker.ready;
            await reg.showNotification('जिल्हा परिषद नांदेड | आपला भेट क्रमांक आला आहे!', {
              body: `टोकन ${appointmentId}: कृपया सीईओ कार्यालयात यावे.`,
              icon: '/icons/icon-192.png',
              tag: `local-turn-${appointmentId}`,
              renotify: true,
              requireInteraction: true,
              vibrate: [400, 150, 400, 150, 600]
            });
          } else {
            new Notification('आपला भेट क्रमांक आला आहे!', {
              body: `टोकन ${appointmentId}: कृपया सीईओ कार्यालयात यावे.`
            });
          }
        } catch {
          // Ignore notification permission fallback errors
        }
      }
    },
    [appointmentId, language, showToast]
  );

  // Fetch latest status from backend (used on mount & by 1-minute client sync)
  const syncStatusFromServer = useCallback(async () => {
    if (!appointmentId) return;
    try {
      const res = await appointmentService.getPublicAppointmentStatus(appointmentId, trackingToken);
      if (res && res.success) {
        setFetchedApp((prev) => ({ ...prev, ...res }));
        setLastSyncedAt(new Date());
      }
    } catch {
      // Keep cached status if temporarily offline
    }
  }, [appointmentId, trackingToken]);

  // Save active appointment reference & subscribe to Socket.IO + 1-minute automatic sync
  useEffect(() => {
    if (!appointmentId) return;

    try {
      localStorage.setItem(
        'zp_active_appointment',
        JSON.stringify({
          appointmentId,
          trackingToken: trackingToken || '',
          officeCode: officeCode || 'zp-ceo-nanded',
          savedAt: Date.now()
        })
      );
    } catch {
      // Ignore storage error
    }

    socket.emit('subscribe:appointment', { appointmentId });

    const handlePositionUpdate = (update) => {
      if (update && (update.appointmentId === appointmentId || update.id === appointmentId)) {
        setFetchedApp((prev) => ({
          ...prev,
          currentQueuePosition: update.queuePosition,
          queuePosition: update.queuePosition,
          estimatedStartTime: update.estimatedStartTime,
          estimatedEndTime: update.estimatedEndTime,
          estimatedTimeFormatted: update.estimatedTimeFormatted,
          status: update.status || prev?.status
        }));
        setLastSyncedAt(new Date());
      }
    };

    const handleYourTurn = (turnData) => {
      if (turnData && (turnData.appointmentId === appointmentId || turnData.id === appointmentId)) {
        setFetchedApp((prev) => ({
          ...prev,
          currentQueuePosition: 1,
          queuePosition: 1,
          estimatedStartTime: turnData.estimatedStartTime || prev?.estimatedStartTime,
          estimatedEndTime: turnData.estimatedEndTime || prev?.estimatedEndTime
        }));
        triggerLocalTurnAlert('socket_your_turn');
      }
    };

    const handleRescheduled = (update) => {
      if (update && (update.appointmentId === appointmentId || update.id === appointmentId)) {
        setFetchedApp((prev) => ({
          ...prev,
          status: 'RESCHEDULED',
          rescheduledToDate: update.rescheduledToDate,
          rescheduleMessage: update.rescheduleMessage,
          queuePosition: null,
          currentQueuePosition: null
        }));
        setLastSyncedAt(new Date());
      }
    };

    socket.on('appointment:positionUpdated', handlePositionUpdate);
    socket.on('appointment:timeUpdated', handlePositionUpdate);
    socket.on('appointment:yourTurn', handleYourTurn);
    socket.on('appointment:rescheduled', handleRescheduled);

    // Initial sync
    syncStatusFromServer();

    // 1-Minute Client Sync Cron: keeps token queue number & countdown synchronized every 60s
    const oneMinuteSyncTimer = setInterval(() => {
      syncStatusFromServer();
    }, 60000);

    return () => {
      clearInterval(oneMinuteSyncTimer);
      socket.off('appointment:positionUpdated', handlePositionUpdate);
      socket.off('appointment:timeUpdated', handlePositionUpdate);
      socket.off('appointment:yourTurn', handleYourTurn);
      socket.off('appointment:rescheduled', handleRescheduled);
    };
  }, [appointmentId, officeCode, syncStatusFromServer, triggerLocalTurnAlert]);

  // Real-time 1-second countdown timer toward scheduled start time
  useEffect(() => {
    if (!isActive || !liveAppointment?.estimatedStartTime) {
      setRemainingSeconds(null);
      return;
    }

    const updateTimer = () => {
      const secs = getSecondsUntilISTTime(liveAppointment.estimatedStartTime);
      setRemainingSeconds(secs);
      if (secs === 0) {
        triggerLocalTurnAlert('timer_reached');
      }
    };

    updateTimer();
    const secInterval = setInterval(updateTimer, 1000);
    return () => clearInterval(secInterval);
  }, [isActive, liveAppointment?.estimatedStartTime, triggerLocalTurnAlert]);

  // Trigger alert when position transitions to #1
  useEffect(() => {
    if (isActive && currentPos === 1) {
      triggerLocalTurnAlert('position_one');
    }
  }, [isActive, currentPos, triggerLocalTurnAlert]);

  // Enable Web Push + Unlock Audio Chime
  const handleEnableAlerts = async () => {
    setIsSubscribingPush(true);
    try {
      await unlockAudioContext();
      setSoundUnlocked(true);
      await playTestAlertSound();

      if (typeof Notification !== 'undefined') {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          setPushEnabled(true);

          if ('serviceWorker' in navigator && 'PushManager' in window && appointmentId) {
            const registration = await navigator.serviceWorker.ready;
            const vapidRes = await appointmentService.getVapidPublicKey();

            if (vapidRes && vapidRes.publicKey) {
              let subscription = await registration.pushManager.getSubscription();
              if (!subscription) {
                subscription = await registration.pushManager.subscribe({
                  userVisibleOnly: true,
                  applicationServerKey: urlBase64ToUint8Array(vapidRes.publicKey)
                });
              }

              await appointmentService.subscribePushNotifications(appointmentId, subscription.toJSON());
            }
          }
          showToast('मोबाईल अलर्ट व आवाज यशस्वीरित्या सुरू झाले!', 'success');
        } else {
          showToast('आवाज सुरू झाला आहे, परंतु लॉक-स्क्रीन सूचनांसाठी कृपया Notification परवानगी द्या.', 'warning');
        }
      }
    } catch (err) {
      showToast('आवाज सुरू झाला आहे. सूचना परवानगी तपासा.', 'info');
    } finally {
      setIsSubscribingPush(false);
    }
  };

  if (!liveAppointment) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col justify-between">
        <PublicGovHeader />
        <main className="flex-1 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-md border border-slate-300 text-center space-y-4 max-w-sm w-full">
            <p className="text-base font-bold text-slate-900 font-devanagari">नोंदणी तपशील सापडले नाहीत.</p>
            <button
              type="button"
              onClick={() => navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}`)}
              className="w-full min-h-[48px] py-3 bg-slate-900 hover:bg-slate-800 text-white rounded text-sm font-bold cursor-pointer"
            >
              नवीन टोकन नोंदणी करा
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between pb-safe">
      <ToastNotification />
      <PublicGovHeader />

      {/* Center Official Token Receipt */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-3 py-4 sm:p-6">
        <div className="bg-white rounded-md border border-slate-300 overflow-hidden">
          {/* Status Header Banner */}
          {isRescheduled ? (
            <div className="p-4 sm:p-6 bg-amber-50 border-b-2 border-amber-500 text-center space-y-3" role="status" aria-live="polite">
              <div className="inline-flex items-center gap-2 bg-white border border-amber-400 text-amber-900 text-xs font-bold px-3 py-1 rounded uppercase tracking-wide">
                <CalendarClock className="w-4 h-4 text-amber-800" aria-hidden="true" />
                <span>भेट उद्यासाठी पुनर्नियोजित (Appointment Rescheduled)</span>
              </div>

              <h1 className="text-lg sm:text-2xl font-bold text-slate-900 font-devanagari">
                आज आपली भेट होऊ शकली नाही
              </h1>

              <div className="max-w-xl mx-auto bg-white p-4 rounded border border-amber-300 space-y-2 text-left">
                <p className="text-sm sm:text-base font-bold text-slate-900 font-devanagari leading-relaxed">
                  "आज आपली भेट होऊ शकली नाही. कृपया उद्या भेटण्यासाठी यावे. धन्यवाद."
                </p>
                <p className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                  "Your appointment could not be completed today. Kindly visit tomorrow. Thank you."
                </p>

                <div className="mt-2 pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-bold text-slate-800">पुढील भेटीची तारीख (New Visit Date):</span>
                  <span className="font-bold text-amber-900 bg-amber-50 px-2.5 py-1 rounded border border-amber-300 font-mono">
                    {liveAppointment.rescheduledToDate || 'उद्या (Tomorrow)'}
                  </span>
                </div>

                {liveAppointment.rescheduleMessage && (
                  <div className="pt-2 border-t border-slate-200 text-xs sm:text-sm text-slate-800">
                    <span className="font-bold">कार्यालयाचा निरोप: </span>
                    <span>"{liveAppointment.rescheduleMessage}"</span>
                  </div>
                )}
              </div>
            </div>
          ) : isCompleted ? (
            <div className="p-4 sm:p-6 bg-emerald-50 border-b-2 border-emerald-700 text-center space-y-2" role="status" aria-live="polite">
              <div className="inline-flex items-center gap-1.5 bg-white border border-emerald-400 text-emerald-900 text-xs font-bold px-3 py-1 rounded">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>भेट पूर्ण झाली (Appointment Completed)</span>
              </div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900 font-devanagari">
                आपली भेट यशस्वीरित्या पूर्ण झाली आहे.
              </h1>
            </div>
          ) : isRejected ? (
            <div className="p-4 sm:p-6 bg-red-50 border-b-2 border-red-700 text-center space-y-2" role="status" aria-live="polite">
              <div className="inline-flex items-center gap-1.5 bg-white border border-red-400 text-red-900 text-xs font-bold px-3 py-1 rounded">
                <XCircle className="w-4 h-4 text-red-700" aria-hidden="true" />
                <span>अर्ज नाकारण्यात आला (Appointment Rejected)</span>
              </div>
              {liveAppointment.rejectionReason && (
                <p className="text-sm font-medium text-red-900">
                  कारण: {liveAppointment.rejectionReason}
                </p>
              )}
            </div>
          ) : isMyTurnNow ? (
            <div className="p-4 sm:p-6 bg-amber-50 border-b-2 border-amber-600 text-center space-y-2" role="alert" aria-live="assertive">
              <div className="inline-flex items-center gap-2 bg-amber-700 text-white text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded uppercase tracking-wide">
                <BellRing className="w-4 h-4" aria-hidden="true" />
                <span>आपला भेट क्रमांक आला आहे (Your Turn Now!)</span>
              </div>
              <h1 className="text-lg sm:text-2xl font-bold text-slate-900 font-devanagari">
                कृपया आता मुख्य कार्यकारी अधिकारी (CEO) कार्यालयात यावे
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-slate-800">
                Your appointment turn has arrived. Please proceed to the CEO Office now.
              </p>
            </div>
          ) : (
            <div className="p-4 sm:p-6 bg-emerald-50 border-b-2 border-emerald-700 text-center space-y-2">
              <div className="inline-flex items-center gap-2 text-emerald-900 font-bold text-xs uppercase tracking-wide bg-white border border-emerald-300 px-3 py-1 rounded">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                <span>अधिकृत टोकन पावती (Official Token Receipt)</span>
              </div>

              <h1 className="text-lg sm:text-2xl font-bold text-slate-900 font-devanagari">
                {t('successTitle')}
              </h1>

              <div className="max-w-lg mx-auto bg-white p-3 rounded border border-emerald-200 space-y-1">
                <p className="text-xs sm:text-sm font-bold text-slate-900 font-devanagari leading-snug">
                  "{t('successMarathiMsg')}"
                </p>
                <p className="text-xs font-medium text-slate-700 leading-snug">
                  "{t('successEnglishMsg')}"
                </p>
              </div>
            </div>
          )}

          {/* Receipt Body */}
          <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* Left Column: Token Badge, Live Countdown Timer & Mobile Alert Controls */}
            <div className="md:col-span-5 space-y-3.5">
              <div className="bg-slate-900 text-white rounded-md p-4 sm:p-5 border border-slate-800 text-center">
                <div className="flex justify-between items-center text-xs font-bold text-amber-300 uppercase tracking-wider pb-3 border-b border-slate-700">
                  <span>{t('appointmentIdLabel')}</span>
                  <span className="font-mono bg-slate-800 border border-slate-600 px-2.5 py-0.5 rounded text-white text-xs select-all">
                    {liveAppointment.id || liveAppointment.appointmentId}
                  </span>
                </div>

                {isActive && (
                  <>
                    <div className="my-4">
                      <span className="text-xs text-slate-200 font-medium block">
                        {t('liveQueuePositionLabel')}
                      </span>
                      <div className="text-5xl font-black text-amber-400 font-mono tracking-tight my-1.5 tabular-nums">
                        #{currentPos || 1}
                      </div>
                      <span className="text-xs text-emerald-300 font-bold inline-flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" aria-hidden="true" />
                        <span>Live FIFO Queue</span>
                      </span>
                    </div>

                    {/* Live Countdown Timer */}
                    <div className="bg-slate-800 border border-slate-700 rounded p-3 my-3">
                      <div className="text-[11px] uppercase tracking-wider font-bold text-slate-300 flex items-center justify-center gap-1.5">
                        <Timer className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                        <span>{language === 'mr' ? 'भेटीसाठी उर्वरित वेळ (Live Timer)' : 'Time Remaining Until Turn'}</span>
                      </div>
                      <div className="text-2xl sm:text-3xl font-bold font-mono text-white mt-1 tabular-nums">
                        {isMyTurnNow ? '00:00 (आता या)' : formatCountdown(remainingSeconds)}
                      </div>
                    </div>
                  </>
                )}

                <div className="mt-3 pt-3 border-t border-slate-700 flex items-center justify-between text-xs sm:text-sm">
                  <span className="text-slate-200 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-amber-400" aria-hidden="true" />
                    <span>{t('estimatedTimeRange')}:</span>
                  </span>
                  <span className="font-bold text-amber-300 text-sm sm:text-base tabular-nums">
                    {getAppointmentDisplayTime(liveAppointment, slotDuration)}
                  </span>
                </div>
              </div>

              {/* Mobile Alert & 1-Minute Sync Card */}
              {isActive && (
                <div className="bg-slate-50 border border-slate-300 rounded-md p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs text-slate-900">
                      <span className="font-bold block">मोबाईल अलर्ट व लॉक-स्क्रीन सूचना</span>
                      <span className="text-slate-700">
                        आपला क्रमांक येताच मोबाईलवर आवाज व सूचना मिळेल (स्क्रीन बंद असली तरीही).
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    <button
                      type="button"
                      onClick={handleEnableAlerts}
                      disabled={isSubscribingPush}
                      className={`w-full min-h-[44px] py-2 px-3 rounded text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                        pushEnabled && soundUnlocked
                          ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                          : 'bg-amber-700 hover:bg-amber-800 text-white'
                      }`}
                    >
                      <BellRing className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isSubscribingPush
                          ? 'सुरू होत आहे...'
                          : pushEnabled && soundUnlocked
                            ? 'अलर्ट व आवाज सुरू आहेत (Enabled)'
                            : 'अलर्ट आवाज व सूचना सुरू करा (Enable Alerts)'}
                      </span>
                    </button>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={playTestAlertSound}
                        className="flex-1 min-h-[40px] py-1.5 px-3 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4 text-slate-700" aria-hidden="true" />
                        <span>आवाज तपासा (Test Sound)</span>
                      </button>

                      <button
                        type="button"
                        onClick={syncStatusFromServer}
                        className="min-h-[40px] py-1.5 px-3 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-900 text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer"
                        title="Refresh live queue status now"
                      >
                        <RefreshCw className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
                        <span>Sync</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-700 flex items-center justify-between border-t border-slate-200 pt-2">
                    <span>Auto-sync: दर १ मिनिटांनी (Every 1 min)</span>
                    <span className="font-mono">
                      {lastSyncedAt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </p>
                </div>
              )}
            </div>

            {/* Right Column: Structured Receipt Details */}
            <div className="md:col-span-7 space-y-4">
              <div className="bg-white rounded border border-slate-300 divide-y divide-slate-200 text-xs sm:text-sm">
                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium">{t('applicantName')}:</span>
                  <span className="font-bold text-slate-900 text-right font-devanagari">
                    {liveAppointment.applicantName}
                  </span>
                </div>

                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium">{t('mobileNumber')}:</span>
                  <span className="font-semibold text-slate-900 font-mono">
                    {liveAppointment.mobileNumber}
                  </span>
                </div>

                {liveAppointment.schoolName && (
                  <div className="flex justify-between gap-3 px-4 py-2.5">
                    <span className="text-slate-700 font-medium">{language === 'mr' ? 'शाळेचे नाव:' : 'School Name:'}</span>
                    <span className="font-semibold text-slate-900 text-right font-devanagari">
                      {liveAppointment.schoolName}
                    </span>
                  </div>
                )}

                {liveAppointment.designation && (
                  <div className="flex justify-between gap-3 px-4 py-2.5">
                    <span className="text-slate-700 font-medium">{language === 'mr' ? 'पद / हुद्दा:' : 'Designation:'}</span>
                    <span className="font-semibold text-slate-900 text-right font-devanagari">
                      {liveAppointment.designation}
                    </span>
                  </div>
                )}

                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium flex-shrink-0">{t('reasonPurpose')}:</span>
                  <span className="font-semibold text-slate-900 text-right font-devanagari">
                    {liveAppointment.reason}
                  </span>
                </div>

                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium flex-shrink-0">{t('sourceLocation')}:</span>
                  <span className="font-semibold text-slate-900 text-right font-devanagari">
                    {liveAppointment.location}
                  </span>
                </div>

                <div className="flex justify-between gap-3 px-4 py-2.5">
                  <span className="text-slate-700 font-medium flex-shrink-0">{t('submissionTime')}:</span>
                  <span className="font-semibold text-slate-900 text-right">
                    {formatDateTime(liveAppointment.submittedAt, language)}
                  </span>
                </div>
              </div>

              {/* Important Notice */}
              <div className="p-3.5 bg-amber-50 rounded border border-amber-300 text-xs sm:text-sm text-slate-900 space-y-1.5">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                  <span>महत्त्वाची सूचना (Important Notice)</span>
                </div>
                <p className="leading-relaxed">{t('livePositionNotice')}</p>
                <p className="font-semibold text-slate-900">{t('keepPageOpenTip')}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="sm:flex-1 min-h-[48px] py-3 px-4 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-900 text-sm font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>टोकन पावती प्रिंट करा (Print Token)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.removeItem('zp_active_appointment');
                    } catch {}
                    navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}`);
                  }}
                  className="min-h-[48px] py-3 px-5 rounded bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>नवीन टोकन (Register Another)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-700 py-4 px-3 border-t border-slate-300 bg-white">
        जिल्हा परिषद नांदेड | टोकन क्रमांक प्रत्यक्ष पडताळणीसाठी सोबत बाळगा
      </footer>
    </div>
  );
};
