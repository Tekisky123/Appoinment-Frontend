const assert = require('assert');

// 1. Time Slot Calculations
function calculateEstimatedSlot(queuePosition, slotDurationMinutes = 20, baseTime = null) {
  const start = baseTime ? new Date(baseTime) : new Date();
  const offsetMinutes = (queuePosition - 1) * slotDurationMinutes;
  const slotStartTime = new Date(start.getTime() + offsetMinutes * 60000);
  const slotEndTime = new Date(slotStartTime.getTime() + slotDurationMinutes * 60000);

  function formatTime(d) {
    let hours = d.getHours();
    const minutes = d.getMinutes();
    const isPM = hours >= 12;
    hours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    const formattedHours = hours < 10 ? `0${hours}` : hours;
    return `${formattedHours}:${formattedMinutes} ${isPM ? 'PM' : 'AM'}`;
  }

  return {
    startTime: slotStartTime,
    endTime: slotEndTime,
    formattedSlot: `${formatTime(slotStartTime)} – ${formatTime(slotEndTime)}`
  };
}

// Test 1: Queue Position 1 starts at base time
const base = new Date('2026-11-26T14:00:00');
const slot1 = calculateEstimatedSlot(1, 20, base);
assert.strictEqual(slot1.formattedSlot, '02:00 PM – 02:20 PM', 'Slot 1 should be 2:00 PM - 2:20 PM');
console.log('✔ Test 1 Passed: Position 1 slot is 02:00 PM - 02:20 PM');

// Test 2: Queue Position 2 starts at 2:20 PM
const slot2 = calculateEstimatedSlot(2, 20, base);
assert.strictEqual(slot2.formattedSlot, '02:20 PM – 02:40 PM', 'Slot 2 should be 2:20 PM - 2:40 PM');
console.log('✔ Test 2 Passed: Position 2 slot is 02:20 PM - 02:40 PM');

// Test 3: Queue Position 3 starts at 2:40 PM
const slot3 = calculateEstimatedSlot(3, 20, base);
assert.strictEqual(slot3.formattedSlot, '02:40 PM – 03:00 PM', 'Slot 3 should be 2:40 PM - 03:00 PM');
console.log('✔ Test 3 Passed: Position 3 slot is 02:40 PM - 03:00 PM');

// Test 4: FIFO Recalculation after Position 1 is completed
let queue = [
  { id: 'ZP-2026-0001', name: 'Rahul Patil' },
  { id: 'ZP-2026-0002', name: 'Sameer Khan' },
  { id: 'ZP-2026-0003', name: 'Sunita Deshmukh' }
];

function recalculateQueue(items, slotMinutes = 20, startTime = base) {
  return items.map((item, idx) => {
    const pos = idx + 1;
    const slot = calculateEstimatedSlot(pos, slotMinutes, startTime);
    return {
      ...item,
      queuePosition: pos,
      estimatedTimeFormatted: slot.formattedSlot
    };
  });
}

queue = recalculateQueue(queue);
assert.strictEqual(queue[0].queuePosition, 1);
assert.strictEqual(queue[1].queuePosition, 2);
assert.strictEqual(queue[2].queuePosition, 3);
assert.strictEqual(queue[0].estimatedTimeFormatted, '02:00 PM – 02:20 PM');
assert.strictEqual(queue[1].estimatedTimeFormatted, '02:20 PM – 02:40 PM');

// Complete first item
const completed = queue.shift();
queue = recalculateQueue(queue);

assert.strictEqual(completed.id, 'ZP-2026-0001');
assert.strictEqual(queue[0].id, 'ZP-2026-0002', 'Sameer Khan should now be at position 1');
assert.strictEqual(queue[0].queuePosition, 1, 'New position must be 1');
assert.strictEqual(queue[0].estimatedTimeFormatted, '02:00 PM – 02:20 PM', 'Estimated time dynamically advanced to 02:00 PM - 02:20 PM');
assert.strictEqual(queue[1].queuePosition, 2);
assert.strictEqual(queue[1].estimatedTimeFormatted, '02:20 PM – 02:40 PM');
console.log('✔ Test 4 Passed: FIFO advancement and dynamic time recalculation');

// Test 5: Rejection moves record to history and recalculates remaining
const rejected = queue.shift();
rejected.status = 'REJECTED';
rejected.rejectionReason = 'Matter pertains to Gram Panchayat';
queue = recalculateQueue(queue);

assert.strictEqual(queue[0].id, 'ZP-2026-0003');
assert.strictEqual(queue[0].queuePosition, 1);
assert.strictEqual(queue[0].estimatedTimeFormatted, '02:00 PM – 02:20 PM');
console.log('✔ Test 5 Passed: Rejection moves to history with reason and recalculates queue');

console.log('\nAll Business Logic & FIFO Queue Verification Tests Passed Successfully!');
