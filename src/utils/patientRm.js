/** Kunci perbandingan No. RM (huruf besar, tanpa pemisah). */
export function normRmKey(s) {
  return String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/** Ambil angka terbesar dari pola RM-#### di daftar string RM. */
export function maxRmNumericFromList(rmList) {
  let max = 0;
  for (const rm of rmList) {
    const m = String(rm).match(/RM-(\d+)/i);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return max;
}

export function collectAllRms(patients, bookings, waitingList) {
  const out = [];
  for (const p of patients) out.push(p.rm);
  for (const b of bookings) out.push(b.rm);
  for (const w of waitingList) out.push(w.rm);
  return out;
}

export function nextAutoRm(patients, bookings, waitingList) {
  const max = maxRmNumericFromList(collectAllRms(patients, bookings, waitingList));
  const n = max + 1;
  return `RM-${String(n).padStart(4, '0')}`;
}

/** Normalisasi input RM untuk penyimpanan (RM-#### atau angka saja). */
export function formatRmInput(raw) {
  const t = String(raw || '').trim().replace(/\s/g, '');
  if (!t) return '';
  if (/^RM-/i.test(t)) {
    const m = t.match(/^RM-(\d+)$/i);
    if (m) return `RM-${m[1]}`;
    return t.replace(/^rm-/i, 'RM-');
  }
  const digits = t.replace(/\D/g, '');
  if (digits) return `RM-${digits.padStart(4, '0')}`;
  return '';
}
