import { calculateEstimatedSlot } from './timeUtils';

/**
 * Generates a clean sequential government appointment ID
 * Format: ZP-2026-XXXX (e.g. ZP-2026-0001)
 */
export function generateAppointmentId(sequenceNumber) {
  const year = new Date().getFullYear();
  const padded = String(sequenceNumber).padStart(4, '0');
  return `ZP-${year}-${padded}`;
}

/**
 * Recalculates FIFO Queue positions and Estimated Times for all active appointments
 * @param {Array} appointments - List of active appointments in queue order
 * @param {number} slotDurationMinutes - Minutes per slot
 * @param {Date} startTimeAnchor - Current time anchor
 * @returns {Array} Updated array with recalculated queuePosition and estimated times
 */
export function recalculateQueue(appointments, slotDurationMinutes = 20, startTimeAnchor = null) {
  const baseTime = startTimeAnchor || new Date();

  return appointments.map((appointment, index) => {
    const queuePosition = index + 1;
    const { startTime, endTime, formattedSlot } = calculateEstimatedSlot(
      queuePosition,
      slotDurationMinutes,
      baseTime
    );

    return {
      ...appointment,
      queuePosition,
      estimatedStartTime: startTime.toISOString(),
      estimatedEndTime: endTime.toISOString(),
      estimatedTimeFormatted: formattedSlot,
    };
  });
}
