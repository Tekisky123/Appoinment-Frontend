import alertSoundUrl from '../assets/alert.mp3';

const MAX_ALERT_DURATION_MS = 2 * 60 * 1000; // Stop playing alert automatically after 2 minutes

let loopAudioEl = null;
let audioCtx = null;
let decodedBuffer = null;
let bufferSourceNode = null;
let audioUnlocked = false;
let alertStopTimeoutId = null;
let isCurrentlyLooping = false;

const urlBase64ToUint8Array = (base64String) => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export const isNotificationSupported = () =>
  typeof window !== 'undefined' && 'Notification' in window;

export const getNotificationPermissionState = () => {
  if (!isNotificationSupported()) return 'unsupported';
  return Notification.permission; // 'default' | 'granted' | 'denied'
};

export const isAudioUnlocked = () => audioUnlocked;

/**
 * Checks whether all compulsory alerts are ready for the current browser.
 * On browsers supporting Notification API, both Notification='granted' and audioUnlocked are required.
 * On browsers without Notification API (e.g. non-PWA iOS Safari tabs), audioUnlocked is required.
 */
export const areCompulsoryPermissionsReady = () => {
  if (isNotificationSupported()) {
    return Notification.permission === 'granted' && audioUnlocked;
  }
  return audioUnlocked;
};

const ensureAudioContext = () => {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

const preloadAlertBuffer = async () => {
  try {
    const ctx = ensureAudioContext();
    if (!ctx || decodedBuffer) return decodedBuffer;
    const response = await fetch(alertSoundUrl);
    const arrayBuffer = await response.arrayBuffer();
    decodedBuffer = await ctx.decodeAudioData(arrayBuffer);
    return decodedBuffer;
  } catch {
    return null;
  }
};

/**
 * Must be called inside a user gesture (click/tap) so Chrome, Safari, Edge, and Firefox
 * permit looping alert.mp3 later when the user's turn arrives.
 */
export const unlockAlertAudio = async () => {
  let unlocked = false;

  try {
    const ctx = ensureAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      // Play a silent 1-sample buffer to unlock iOS Safari Web Audio
      const silent = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
      unlocked = true;
      void preloadAlertBuffer();
    }
  } catch {
    // Continue to HTMLAudioElement unlock
  }

  try {
    if (!loopAudioEl) {
      loopAudioEl = new Audio(alertSoundUrl);
      loopAudioEl.loop = true;
      loopAudioEl.preload = 'auto';
      loopAudioEl.playsInline = true;
    }
    loopAudioEl.muted = true;
    loopAudioEl.volume = 0.01;
    await loopAudioEl.play();
    loopAudioEl.pause();
    loopAudioEl.currentTime = 0;
    loopAudioEl.muted = false;
    loopAudioEl.volume = 1.0;
    unlocked = true;
  } catch (err) {
    console.warn('[AlertAudio] HTMLAudio unlock deferred:', err.message);
  }

  if (unlocked) {
    audioUnlocked = true;
  }
  return audioUnlocked;
};

/**
 * Stops looping alert audio and clears the 2-minute auto-stop timer.
 */
export const stopLoopingAlertAudio = () => {
  isCurrentlyLooping = false;
  if (alertStopTimeoutId) {
    clearTimeout(alertStopTimeoutId);
    alertStopTimeoutId = null;
  }

  try {
    if (loopAudioEl) {
      loopAudioEl.pause();
      loopAudioEl.currentTime = 0;
    }
  } catch {
    // Ignore pause errors
  }

  try {
    if (bufferSourceNode) {
      bufferSourceNode.stop();
      bufferSourceNode.disconnect();
      bufferSourceNode = null;
    }
  } catch {
    bufferSourceNode = null;
  }

  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  } catch {
    // Ignore vibration errors
  }
};

/**
 * Plays alert.mp3 fast (1.35x speed) in a continuous loop for up to 2 minutes,
 * then stops automatically. Uses Web Audio fallback if HTMLAudioElement is restricted.
 */
export const startLoopingAlertAudio = async (onAutoStop) => {
  if (isCurrentlyLooping) return true;

  let started = false;

  try {
    if (!loopAudioEl) {
      loopAudioEl = new Audio(alertSoundUrl);
      loopAudioEl.preload = 'auto';
      loopAudioEl.playsInline = true;
    }
    loopAudioEl.loop = true;
    loopAudioEl.muted = false;
    loopAudioEl.volume = 1.0;
    loopAudioEl.playbackRate = 1.35; // Fast repetitive alert cadence
    await loopAudioEl.play();
    started = true;
  } catch {
    // Fallback to Web Audio API buffer playback (cross-browser resilient)
    try {
      const ctx = ensureAudioContext();
      const buf = decodedBuffer || (await preloadAlertBuffer());
      if (ctx && buf) {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;
        src.playbackRate.value = 1.35;
        src.connect(ctx.destination);
        src.start(0);
        bufferSourceNode = src;
        started = true;
      }
    } catch {
      started = false;
    }
  }

  if (started) {
    isCurrentlyLooping = true;

    try {
      if ('mediaSession' in navigator && typeof window.MediaMetadata === 'function') {
        navigator.mediaSession.metadata = new window.MediaMetadata({
          title: 'ZP CEO Office — Your Turn Now',
          artist: 'Zilla Parishad Nanded',
          album: 'Digital Queue Alert'
        });
      }
      if ('vibrate' in navigator) {
        navigator.vibrate([400, 150, 400, 150, 400, 150, 400]);
      }
    } catch {
      // Optional enhancements
    }

    if (alertStopTimeoutId) clearTimeout(alertStopTimeoutId);
    alertStopTimeoutId = setTimeout(() => {
      stopLoopingAlertAudio();
      if (typeof onAutoStop === 'function') {
        onAutoStop();
      }
    }, MAX_ALERT_DURATION_MS);
  }

  return started;
};

/**
 * Subscribes to Web Push via Service Worker using backend VAPID public key.
 */
export const subscribeToWebPush = async (appointmentService) => {
  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      return null;
    }

    let registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      registration = await navigator.serviceWorker.register('/sw.js');
    }
    await navigator.serviceWorker.ready;

    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      const keyRes = await appointmentService.getVapidPublicKey();
      const publicKey = keyRes?.publicKey;
      if (!publicKey) return null;

      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(publicKey)
      });
    }

    const subJson = typeof subscription.toJSON === 'function' ? subscription.toJSON() : subscription;
    if (subJson?.endpoint) {
      localStorage.setItem('zp_push_subscription', JSON.stringify(subJson));
    }
    return subJson;
  } catch (err) {
    console.warn('[WebPush] Subscription notice:', err.message);
    return null;
  }
};

export const getStoredPushSubscription = () => {
  try {
    const raw = localStorage.getItem('zp_push_subscription');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * Compulsory pre-submission permission flow across all browsers:
 * 1. Unlocks alert.mp3 + AudioContext inside the user gesture
 * 2. Requests Notification permission if supported by browser
 * 3. Subscribes Service Worker to Web Push when supported
 */
export const requestCompulsoryPermissions = async (appointmentService) => {
  const soundOk = await unlockAlertAudio();

  if (!isNotificationSupported()) {
    return {
      ok: soundOk,
      permission: 'unsupported',
      audioUnlocked: soundOk,
      subscription: null,
      error: soundOk ? '' : 'Please tap Allow to enable sound alerts.'
    };
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    try {
      permission = await Notification.requestPermission();
    } catch {
      permission = Notification.permission;
    }
  } else if (permission === 'denied') {
    // Some embedded WebViews / resettable browsers allow re-requesting; safe try
    try {
      const retryPerm = await Notification.requestPermission();
      if (retryPerm) permission = retryPerm;
    } catch {
      // Remain 'denied' so UI keeps displaying instructions
    }
  }

  if (permission !== 'granted') {
    return {
      ok: false,
      permission,
      audioUnlocked: soundOk,
      subscription: null,
      error: 'Notification permission is required.'
    };
  }

  const subscription = await subscribeToWebPush(appointmentService);

  return {
    ok: true,
    permission,
    audioUnlocked: soundOk,
    subscription
  };
};

/**
 * Watches browser notification permission changes (e.g., when a user toggles Allow in Site Settings)
 * and invokes onChange(state) immediately without requiring a full page reload.
 */
export const watchNotificationPermission = (onChange) => {
  if (typeof window === 'undefined' || !navigator?.permissions?.query) {
    return () => {};
  }

  let statusObj = null;
  let active = true;

  const handleChange = () => {
    if (active && typeof onChange === 'function') {
      onChange(getNotificationPermissionState());
    }
  };

  navigator.permissions
    .query({ name: 'notifications' })
    .then((permStatus) => {
      if (!active) return;
      statusObj = permStatus;
      permStatus.addEventListener('change', handleChange);
    })
    .catch(() => {
      // Safari / browsers that do not implement notifications query cleanly
    });

  return () => {
    active = false;
    if (statusObj) {
      statusObj.removeEventListener('change', handleChange);
    }
  };
};

/**
 * Displays an OS-level notification via Service Worker (or Notification API fallback)
 */
export const showTurnOsNotification = async ({
  title,
  body,
  appointmentId,
  url,
  type = 'YOUR_TURN',
  requireInteraction = true
}) => {
  try {
    if (!isNotificationSupported() || Notification.permission !== 'granted') {
      return false;
    }

    const tag = `zp-alert-${appointmentId}-${type}`;
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        await reg.showNotification(title, {
          body,
          icon: '/icons/icon-192.png',
          badge: '/icons/icon-192.png',
          tag,
          renotify: true,
          requireInteraction,
          silent: false,
          vibrate: [500, 150, 500, 150, 500],
          data: { url, appointmentId, type }
        });
        return true;
      }
    }

    new Notification(title, { body, icon: '/icons/icon-192.png', tag });
    return true;
  } catch {
    return false;
  }
};
