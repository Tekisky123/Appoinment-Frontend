/**
 * Time utility functions for ZP CEO Queue Management System
 * Standard appointment slot duration: 20 minutes
 */

// Helper to format Date into 12-hour AM/PM string
export function formatTime12h(date, language = 'en') {
  if (!date) return '';
  const d = new Date(date);
  let hours = d.getHours();
  const minutes = d.getMinutes();
  const isPM = hours >= 12;
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 becomes 12
  const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
  const formattedHours = hours < 10 ? `0${hours}` : hours;
  
  if (language === 'mr') {
    const period = isPM ? 'दुपारी / संध्याकाळी' : 'सकाळी';
    return `${formattedHours}:${formattedMinutes} ${isPM ? 'PM' : 'AM'}`;
  }
  return `${formattedHours}:${formattedMinutes} ${isPM ? 'PM' : 'AM'}`;
}

// Format full date & time for display
export function formatDateTime(dateString, language = 'en') {
  if (!dateString) return '-';
  const d = new Date(dateString);
  const options = { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit', 
    hour12: true 
  };
  return d.toLocaleString(language === 'mr' ? 'mr-IN' : 'en-IN', options);
}

// Format short date (DD/MM/YYYY)
export function formatDateOnly(dateString) {
  if (!dateString) return '-';
  const d = new Date(dateString);
  return d.toLocaleDateString('en-GB'); // DD/MM/YYYY
}

/**
 * Calculates estimated appointment time range for a given queue position.
 * @param {number} queuePosition - 1-indexed queue position
 * @param {number} slotDurationMinutes - Duration per appointment (default: 20 mins)
 * @param {Date|string} baseTime - Starting anchor time
 */
export function calculateEstimatedSlot(queuePosition, slotDurationMinutes = 20, baseTime = null) {
  const start = baseTime ? new Date(baseTime) : new Date();

  // If current minutes is not round, round up to next 5 or 10 min interval for clean demonstration
  const offsetMinutes = (queuePosition - 1) * slotDurationMinutes;
  
  const slotStartTime = new Date(start.getTime() + offsetMinutes * 60000);
  const slotEndTime = new Date(slotStartTime.getTime() + slotDurationMinutes * 60000);

  return {
    startTime: slotStartTime,
    endTime: slotEndTime,
    formattedSlot: `${formatTime12h(slotStartTime)} – ${formatTime12h(slotEndTime)}`
  };
}
