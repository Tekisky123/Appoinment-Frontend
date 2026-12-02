import alertSoundUrl from '../assets/alert.mp3';

let loopAudioEl = null;
let sharedAudioCtx = null;
let audioUnlocked = false;
let audioMuted = false;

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

export const getNotificationPermissionState = () => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission; // 'default' | 'granted' | 'denied'
};

export const isAudioUnlocked = () => audioUnlocked;
export const isAudioMuted = () => audioMuted;

const ensureAudioElement = () => {
  if (!loopAudioEl && typeof window !== 'undefined') {
    loopAudioEl = new Audio(alertSoundUrl);
    loopAudioEl.loop = true;
    loopAudioEl.preload = 'auto';
    loopAudioEl.setAttribute('playsinline', 'true');
  }
  return loopAudioEl;
};

/**
 * Cross-browser audio unlock (Chrome, Safari iOS/macOS, Firefox, Edge, Samsung Internet).
 * Unlocks both Web Audio API (AudioContext) and HTMLAudioElement inside a direct user click.
 */
export const unlockAlertAudio = async () => {
  if (typeof window === 'undefined') return false;

  try {
    // 1. Unlock Web Audio API context (helps iOS Safari & strict browsers)
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      if (!sharedAudioCtx) {
        sharedAudioCtx = new AudioCtx();
      }
      if (sharedAudioCtx.state === 'suspended') {
        await sharedAudioCtx.resume();
      }
      const buffer = sharedAudioCtx.createBuffer(1, 1, 22050);
      const source = sharedAudioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(sharedAudioCtx.destination);
      source.start(0);
    }
  } catch {
    // Web Audio API optional fallback
  }

  try {
    // 2. Unlock HTMLAudioElement with non-muted minimal volume (required for iOS Safari)
    const audio = ensureAudioElement();
    if (!audio) return false;

    audio.muted = false;
    audio.volume = 0.001;
    await audio.play();
    audio.pause();
    audio.currentTime = 0;
    audio.volume = 1.0;
    audioUnlocked = true;
    return true;
  } catch {
    return false;
  }
};

/**
 * Plays a short 0.9s preview of alert.mp3 so user can verify audio works on their device.
 */
export const playBriefTestSound = async () => {
  try {
    const audio = ensureAudioElement();
    if (!audio) return false;
    await unlockAlertAudio();
    audio.loop = false;
    audio.muted = false;
    audio.volume = 0.7;
    audio.currentTime = 0;
    await audio.play();
    setTimeout(() => {
      if (audio && !audio.loop) {
        audio.pause();
        audio.currentTime = 0;
        audio.loop = true;
        audio.volume = 1.0;
      }
    }, 1000);
    return true;
  } catch {
    return false;
  }
};

/**
 * Starts playing alert.mp3 in a continuous loop until muted or stopped.
 */
export const startLoopingAlertAudio = async () => {
  try {
    const audio = ensureAudioElement();
    if (!audio) return false;

    if (sharedAudioCtx && sharedAudioCtx.state === 'suspended') {
      await sharedAudioCtx.resume().catch(() => {});
    }

    audio.loop = true;
    audio.muted = audioMuted;
    audio.volume = audioMuted ? 0 : 1.0;

    if (!audioMuted && audio.paused) {
      await audio.play();
    }

    if ('mediaSession' in navigator && typeof window.MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: 'ZP CEO Office — Your Turn Now',
        artist: 'Zilla Parishad Nanded',
        album: 'Digital Queue Alert'
      });
    }

    if (!audioMuted && typeof navigator.vibrate === 'function') {
      navigator.vibrate([400, 200, 400, 200, 400]);
    }
    return true;
  } catch {
    return false;
  }
};

/**
 * Mutes/pauses the looping alert without dismissing the Turn Popup.
 */
export const muteAlertAudio = () => {
  audioMuted = true;
  try {
    if (loopAudioEl) {
      loopAudioEl.muted = true;
      loopAudioEl.pause();
    }
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(0);
    }
  } catch {
    // Ignore pause errors
  }
};

/**
 * Unmutes and resumes the looping alert.
 */
export const unmuteAlertAudio = async () => {
  audioMuted = false;
  try {
    const audio = ensureAudioElement();
    if (!audio) return false;
    audio.loop = true;
    audio.muted = false;
    audio.volume = 1.0;
    await audio.play();
    return true;
  } catch {
    return false;
  }
};

/**
 * Stops looping alert.mp3 completely and resets mute state for future turns.
 */
export const stopLoopingAlertAudio = () => {
  audioMuted = false;
  try {
    if (loopAudioEl) {
      loopAudioEl.pause();
      loopAudioEl.currentTime = 0;
      loopAudioEl.muted = false;
    }
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(0);
    }
  } catch {
    // Ignore stop errors
  }
};

/**
 * Cross-browser Notification.requestPermission wrapper (Promise + legacy callback Safari support)
 */
const requestNotificationPermissionSafe = () => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return Promise.resolve('unsupported');
  }
  if (Notification.permission !== 'default') {
    return Promise.resolve(Notification.permission);
  }

  return new Promise((resolve) => {
    try {
      const maybePromise = Notification.requestPermission((result) => {
        resolve(result);
      });
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(resolve).catch(() => resolve(Notification.permission));
      }
    } catch {
      resolve(Notification.permission);
    }
  });
};

/**
 * Subscribes to Web Push via Service Worker using backend VAPID public key when supported.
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
  } catch {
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
 * Compulsory pre-submission permission flow (all browsers):
 * 1. Unlocks alert.mp3 inside the click gesture (required for ALL browsers including Safari/iOS)
 * 2. Requests Notification permission when Notification API is supported (must not be denied/default)
 * 3. Subscribes Service Worker to Web Push when PushManager is supported
 */
export const requestCompulsoryPermissions = async (appointmentService) => {
  const unlocked = await unlockAlertAudio();
  const permission = await requestNotificationPermissionSafe();

  // If browser supports Notification API, require it to be granted
  if (permission !== 'unsupported' && permission !== 'granted') {
    return {
      ok: false,
      permission,
      audioUnlocked: unlocked,
      subscription: null,
      error: 'Notification permission is compulsory before submitting.'
    };
  }

  // If browser doesn't support Notification API (e.g., iOS Safari non-PWA or in-app WebView),
  // require audio unlock so the citizen gets looping audio alerts while page is open.
  if (permission === 'unsupported' && !unlocked) {
    return {
      ok: false,
      permission,
      audioUnlocked: false,
      subscription: null,
      error: 'Audio alert permission is required before submitting.'
    };
  }

  const subscription =
    permission === 'granted' ? await subscribeToWebPush(appointmentService) : null;

  return {
    ok: true,
    permission,
    audioUnlocked: unlocked || true,
    subscription
  };
};

/**
 * Displays an OS-level notification via Service Worker (or fallback Notification API)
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
    if (typeof window === 'undefined' || !('Notification' in window) || Notification.permission !== 'granted') {
      return false;
    }

    const tag = `zp-alert-${appointmentId}-${type}`;
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && typeof reg.showNotification === 'function') {
        try {
          await reg.showNotification(title, {
            body,
            icon: '/icons/icon-192.png',
            badge: '/icons/icon-192.png',
            tag,
            renotify: true,
            requireInteraction,
            silent: false,
            vibrate: [500, 200, 500, 200, 500],
            data: { url, appointmentId, type }
          });
        } catch {
          // Safari/Firefox fallback with minimal widely-supported options
          await reg.showNotification(title, {
            body,
            icon: '/icons/icon-192.png',
            tag,
            data: { url, appointmentId, type }
          });
        }
        return true;
      }
    }

    new Notification(title, { body, icon: '/icons/icon-192.png', tag });
    return true;
  } catch {
    return false;
  }
};
