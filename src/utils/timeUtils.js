/**
 * Time utility functions for ZP CEO Queue Management System
 * Standard Timezone: Asia/Kolkata (IST)
 */

export const TIMEZONE = 'Asia/Kolkata';

// Helper to format Date into 12-hour AM/PM string (Asia/Kolkata IST)
export function formatTime12h(date, _language = 'en') {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';

  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: TIMEZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(d);
  } catch {
    let hours = d.getHours();
    const minutes = d.getMinutes();
    const isPM = hours >= 12;
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const formattedHours = hours < 10 ? `0${hours}` : `${hours}`;
    return `${formattedHours}:${formattedMinutes} ${isPM ? 'PM' : 'AM'}`;
  }
}

const resolveLocale = (language = 'mr') => {
  if (language === 'mr') return 'mr-IN';
  if (language === 'hi') return 'hi-IN';
  if (language === 'ur') return 'ur-IN';
  return 'en-IN';
};

// Format full date & time for display
export function formatDateTime(dateString, language = 'en') {
  if (!dateString) return '-';
  const d = dateString instanceof Date ? dateString : new Date(dateString);
  if (isNaN(d.getTime())) return '-';

  const options = {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  };
  return d.toLocaleString(resolveLocale(language), options);
}

// Format short date (DD/MM/YYYY)
export function formatDateOnly(dateString) {
  if (!dateString) return '-';
  const d = dateString instanceof Date ? dateString : new Date(dateString);
  if (isNaN(d.getTime())) return '-';

  return d.toLocaleDateString('en-GB', { timeZone: TIMEZONE });
}

/**
 * Returns formatted live current time string e.g. "03:15:42 PM"
 */
export function getLiveTimeString(date = new Date()) {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).format(date);
}

/**
 * Returns formatted live current date string e.g. "30 Nov 2026"
 */
export function getLiveDateString(date = new Date(), language = 'en') {
  return new Intl.DateTimeFormat(resolveLocale(language), {
    timeZone: TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(date);
}

/**
 * Parses time string like "14:00" or "02:00 PM" into minutes from midnight
 */
export function parseTimeToMinutes(timeStr) {
  if (!timeStr) return NaN;

  if (typeof timeStr === 'string' && timeStr.includes(':')) {
    const parts = timeStr.trim().split(/[:\s]/);
    let hours = parseInt(parts[0], 10);
    const minutes = parseInt(parts[1], 10) || 0;
    const modifier = parts[2] ? parts[2].toUpperCase() : null;

    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    return hours * 60 + minutes;
  }
  return NaN;
}

/**
 * Formats minutes from midnight into 12-hour format e.g. "03:25 PM"
 */
export function formatMinutesTo12h(totalMinutes) {
  let normalized = Math.max(0, totalMinutes);
  let hours = Math.floor(normalized / 60) % 24;
  const minutes = normalized % 60;
  const period = hours >= 12 ? 'PM' : 'AM';

  hours = hours % 12;
  if (hours === 0) hours = 12;

  const paddedH = hours < 10 ? `0${hours}` : `${hours}`;
  const paddedM = minutes < 10 ? `0${minutes}` : `${minutes}`;

  return `${paddedH}:${paddedM} ${period}`;
}

/**
 * Safely extracts or recalculates the allocated time slot window of an appointment.
 * When slotDuration is provided, dynamically calculates the end time based on the appointment's
 * start time + slotDuration + any extra extensions, ensuring instant reactivity when the admin changes duration in settings.
 * If checkLiveOvertime is enabled, automatically adds +5 minutes when current time reaches or exceeds the end time.
 */
export function getAppointmentDisplayTime(appointment, slotDuration, checkLiveOvertime = false) {
  if (!appointment) return '';

  let startStr = appointment.estimatedStartTime || appointment.bookingTime;
  if (!startStr && typeof appointment.appointmentTime === 'string') {
    const parts = appointment.appointmentTime.split(/[–-]/);
    if (parts && parts[0]) startStr = parts[0].trim();
  }
  if (!startStr && (appointment.submittedAt || appointment.createdAt)) {
    startStr = formatTime12h(appointment.submittedAt || appointment.createdAt);
  }

  if (startStr) {
    const rawStart = startStr.includes('–') || startStr.includes('-')
      ? startStr.split(/[–-]/)[0].trim()
      : startStr.trim();

    const startMin = parseTimeToMinutes(rawStart);
    if (!isNaN(startMin) && startMin > 0) {
      const extra = Number(appointment.extraExtensionMinutes || 0);
      const duration = Number(slotDuration) || 20;
      let endMin = startMin + duration + extra;

      if (checkLiveOvertime) {
        const now = new Date();
        const nowParts = new Intl.DateTimeFormat('en-IN', {
          timeZone: TIMEZONE,
          hour: 'numeric',
          minute: 'numeric',
          hour12: false
        }).formatToParts(now);

        const h = parseInt(nowParts.find((p) => p.type === 'hour')?.value || '15', 10);
        const m = parseInt(nowParts.find((p) => p.type === 'minute')?.value || '25', 10);
        const currentISTMinutes = h * 60 + m;

        // If time reaches or passes scheduled slot end, dynamically add 5 min!
        if (currentISTMinutes >= endMin) {
          endMin = Math.max(endMin + 5, currentISTMinutes + 5);
        } else if (endMin - currentISTMinutes <= 1 && endMin > currentISTMinutes) {
          endMin += 5;
        }
      }

      return `${formatMinutesTo12h(startMin)} – ${formatMinutesTo12h(endMin)}`;
    }
  }

  if (typeof appointment.appointmentTime === 'string' && appointment.appointmentTime.trim()) {
    return appointment.appointmentTime.trim();
  }
  if (typeof appointment.estimatedTimeFormatted === 'string' && appointment.estimatedTimeFormatted.trim()) {
    return appointment.estimatedTimeFormatted.trim();
  }
  if (typeof appointment.bookingTime === 'string' && appointment.bookingTime.trim()) {
    return appointment.bookingTime.trim();
  }
  if (appointment.submittedAt || appointment.createdAt) {
    return formatTime12h(appointment.submittedAt || appointment.createdAt);
  }
  return '02:00 PM';
}

/**
 * Formats seconds into MM:SS reverse countdown e.g. "15:00", "14:59", "30:00"
 */
export function formatCountdownMMSS(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Computes reverse wait countdown (in seconds) and automatic +5m overtime steps
 * synchronized with Token #1's servingStartedAt timestamp and server clock offset.
 */
export function computeClientWaitCountdown({
  queuePosition,
  servingStartedAt,
  slotDurationMinutes = 15,
  clockOffsetMs = 0
}) {
  const pos = Number(queuePosition) || 0;
  const slotSec = Math.max(5, Number(slotDurationMinutes) || 15) * 60;

  if (pos < 1) {
    return { waitSeconds: 0, sessionRemainingSeconds: 0, overtimeMinutes: 0 };
  }

  const nowMs = Date.now() + clockOffsetMs;
  const startedMs = servingStartedAt ? new Date(servingStartedAt).getTime() : nowMs;
  const elapsedSec = Math.max(0, Math.floor((nowMs - startedMs) / 1000));

  let token1RemainingSec;
  let overtimeMinutes = 0;

  if (elapsedSec < slotSec) {
    token1RemainingSec = slotSec - elapsedSec;
  } else {
    const overtimeBlocks = Math.floor((elapsedSec - slotSec) / 300) + 1;
    overtimeMinutes = overtimeBlocks * 5;
    token1RemainingSec = slotSec + overtimeBlocks * 300 - elapsedSec;
  }

  if (pos === 1) {
    return {
      waitSeconds: 0,
      sessionRemainingSeconds: token1RemainingSec,
      overtimeMinutes
    };
  }

  return {
    waitSeconds: token1RemainingSec + (pos - 2) * slotSec,
    sessionRemainingSeconds: token1RemainingSec,
    overtimeMinutes
  };
}

