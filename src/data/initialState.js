import { DEMO_PATIENT_PASSWORD } from '../config/patientAuthDemo.js';
import { today } from '../utils/date.js';
import { normRmKey } from '../utils/patientRm.js';

const seedToday = today();

export const initialMachines = [
  { id: 'M01', name: 'Mesin 01', status: 'In Use', patient: 'Bpk. Budi' },
  { id: 'M02', name: 'Mesin 02', status: 'Ready', patient: null },
  { id: 'M03', name: 'Mesin 03', status: 'Cleaning', patient: null },
  { id: 'M04', name: 'Mesin 04', status: 'Ready', patient: null },
  { id: 'M05', name: 'Mesin 05', status: 'Ready', patient: null },
  { id: 'M06', name: 'Mesin 06', status: 'In Use', patient: 'Ibu Ratna' },
  { id: 'M07', name: 'Mesin 07', status: 'Cleaning', patient: null },
  { id: 'M08', name: 'Mesin 08', status: 'Ready', patient: null },
];

export const initialBookings = [
  {
    id: 'B001',
    rm: 'RM-9901',
    name: 'Bpk. Budi',
    date: seedToday,
    session: 'Pagi',
    status: 'Checked-In',
    machine: 'M01',
    phone: '0812-3456-7890',
    queueNumber: 1,
  },
  { id: 'B002', rm: 'RM-9902', name: 'Ibu Siti', date: '2025-10-25', session: 'Siang', status: 'Pending', machine: null, phone: '0813-2345-6789', queueNumber: null },
  { id: 'B003', rm: 'RM-9903', name: 'Sdr. Andi', date: '2025-10-25', session: 'Pagi', status: 'No-Show', machine: null, phone: '0814-3456-7891', queueNumber: null },
  {
    id: 'B004',
    rm: 'RM-9904',
    name: 'Ibu Dewi',
    date: '2025-10-25',
    session: 'Sore',
    status: 'Approved',
    machine: null,
    phone: '0815-4567-8902',
    queueNumber: 1,
  },
  { id: 'B005', rm: 'RM-9905', name: 'Bpk. Hasan', date: '2025-10-26', session: 'Pagi', status: 'Pending', machine: null, phone: '0816-5678-9013', queueNumber: null },
];

export const initialStats = {
  utilization: 85,
  avgWaitTime: 8,
  noShowRate: 4,
};

export const initialWaitingList = [
  { id: 'W001', rm: 'RM-9910', name: 'Ibu Lestari', requestDate: '2025-10-24', session: 'Pagi', position: 1 },
  { id: 'W002', rm: 'RM-9911', name: 'Bpk. Yusuf', requestDate: '2025-10-24', session: 'Siang', position: 2 },
  { id: 'W003', rm: 'RM-9912', name: 'Sdr. Reza', requestDate: '2025-10-25', session: 'Sore', position: 3 },
];

/** Master pasien: seed dari RM unik di booking + waiting list (login portal demo tetap valid). */
function buildInitialPatients() {
  const byKey = new Map();
  for (const b of initialBookings) {
    const k = normRmKey(b.rm);
    if (!byKey.has(k)) {
      byKey.set(k, {
        id: `seed-${k}`,
        rm: b.rm,
        name: b.name,
        phone: b.phone || '-',
        password: DEMO_PATIENT_PASSWORD,
        registeredAt: '2025-09-15T08:00:00.000Z',
      });
    }
  }
  for (const w of initialWaitingList) {
    const k = normRmKey(w.rm);
    if (!byKey.has(k)) {
      byKey.set(k, {
        id: `seed-${k}`,
        rm: w.rm,
        name: w.name,
        phone: '-',
        password: DEMO_PATIENT_PASSWORD,
        registeredAt: `${w.requestDate}T08:00:00.000Z`,
      });
    }
  }
  return Array.from(byKey.values());
}

export const initialPatients = buildInitialPatients();

export const SESSION_OPTIONS = ['Pagi (07:00–11:00)', 'Siang (11:00–15:00)', 'Sore (15:00–19:00)'];
export const SESSION_LABELS = ['Pagi', 'Siang', 'Sore'];
