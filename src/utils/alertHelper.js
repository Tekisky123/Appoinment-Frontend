import alertSoundUrl from '../assets/alert.mp3';

let loopAudioEl = null;
let audioUnlocked = false;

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

/**
 * Must be called inside a direct user gesture (click/tap) so the browser allows
 * looping alert.mp3 later even when a background tab receives a push/poll trigger.
 */
export const unlockAlertAudio = async () => {
  try {
    if (!loopAudioEl) {
      loopAudioEl = new Audio(alertSoundUrl);
      loopAudioEl.loop = true;
      loopAudioEl.preload = 'auto';
    }
    const prevVol = loopAudioEl.volume;
    loopAudioEl.volume = 0.01;
    loopAudioEl.muted = true;
    await loopAudioEl.play();
    loopAudioEl.pause();
    loopAudioEl.currentTime = 0;
    loopAudioEl.muted = false;
    loopAudioEl.volume = prevVol || 1;
    audioUnlocked = true;
    return true;
  } catch (err) {
    console.warn('[AlertAudio] Audio unlock deferred:', err.message);
    return false;
  }
};

/**
 * Plays alert.mp3 in a continuous loop until stopLoopingAlertAudio() is called.
 */
export const startLoopingAlertAudio = async () => {
  try {
    if (!loopAudioEl) {
      loopAudioEl = new Audio(alertSoundUrl);
      loopAudioEl.loop = true;
      loopAudioEl.preload = 'auto';
    }
    loopAudioEl.loop = true;
    loopAudioEl.muted = false;
    loopAudioEl.volume = 1.0;

    if (loopAudioEl.paused) {
      await loopAudioEl.play();
    }

    if ('mediaSession' in navigator && typeof window.MediaMetadata === 'function') {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: 'ZP CEO Office — Your Turn Now',
        artist: 'Zilla Parishad Nanded',
        album: 'Digital Queue Alert'
      });
    }

    if ('vibrate' in navigator) {
      navigator.vibrate([400, 200, 400, 200, 400]);
    }
    return true;
  } catch (err) {
    console.warn('[AlertAudio] Autoplay blocked until user taps screen:', err.message);
    return false;
  }
};

/**
 * Stops looping alert.mp3 immediately.
 */
export const stopLoopingAlertAudio = () => {
  try {
    if (loopAudioEl) {
      loopAudioEl.pause();
      loopAudioEl.currentTime = 0;
    }
    if ('vibrate' in navigator) {
      navigator.vibrate(0);
    }
  } catch {
    // Ignore media/vibration stop errors
  }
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
 * Compulsory pre-submission permission flow:
 * 1. Unlocks alert.mp3 inside the click gesture
 * 2. Requests Notification permission (requires 'granted')
 * 3. Subscribes Service Worker to Web Push for background / closed-browser alerts
 */
export const requestCompulsoryPermissions = async (appointmentService) => {
  await unlockAlertAudio();

  if (typeof window === 'undefined' || !('Notification' in window)) {
    return {
      ok: false,
      permission: 'unsupported',
      audioUnlocked,
      subscription: null,
      error: 'Notifications are not supported in this browser.'
    };
  }

  let permission = Notification.permission;
  if (permission === 'default') {
    permission = await Notification.requestPermission();
  }

  if (permission !== 'granted') {
    return {
      ok: false,
      permission,
      audioUnlocked,
      subscription: null,
      error: 'Notification permission is compulsory before submitting.'
    };
  }

  const subscription = await subscribeToWebPush(appointmentService);

  return {
    ok: true,
    permission,
    audioUnlocked: true,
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
        return true;
      }
    }

    new Notification(title, { body, icon: '/icons/icon-192.png', tag });
    return true;
  } catch {
    return false;
  }
};
