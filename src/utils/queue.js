/** Status booking yang masuk penomoran antrian per slot (tanggal + sesi). */
export const queueEligibleStatuses = ['Approved', 'Checked-In'];

export function maxQueueForSlot(bookings, date, session) {
  let max = 0;
  for (const b of bookings) {
    if (b.date !== date || b.session !== session) continue;
    if (!queueEligibleStatuses.includes(b.status)) continue;
    const q = b.queueNumber;
    if (typeof q === 'number' && !Number.isNaN(q) && q > max) max = q;
  }
  return max;
}

export function nextQueueNumber(bookings, date, session) {
  return maxQueueForSlot(bookings, date, session) + 1;
}

function queueSort(a, b) {
  if (a.date !== b.date) return a.date.localeCompare(b.date);
  if (a.status === 'Checked-In' && b.status !== 'Checked-In') return -1;
  if (a.status !== 'Checked-In' && b.status === 'Checked-In') return 1;
  return (a.queueNumber ?? 0) - (b.queueNumber ?? 0);
}

/**
 * Booking pasien untuk ditampilkan sebagai nomor antrian utama (banner).
 */
export function getPrimaryQueueBooking(myBookings, todayStr) {
  const eligible = b =>
    queueEligibleStatuses.includes(b.status) &&
    b.queueNumber != null &&
    typeof b.queueNumber === 'number';

  const list = myBookings.filter(eligible);
  if (!list.length) return null;

  const byToday = list.filter(b => b.date === todayStr);
  const cinToday = byToday.filter(b => b.status === 'Checked-In');
  if (cinToday.length) return [...cinToday].sort((a, b) => a.queueNumber - b.queueNumber)[0];
  const appToday = byToday.filter(b => b.status === 'Approved');
  if (appToday.length) return [...appToday].sort((a, b) => a.queueNumber - b.queueNumber)[0];

  const future = list.filter(b => b.date >= todayStr).sort(queueSort);
  return future[0] || null;
}
