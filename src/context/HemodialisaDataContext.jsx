import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  initialBookings,
  initialMachines,
  initialPatients,
  initialStats,
  initialWaitingList,
} from '../data/initialState.js';
import { DEMO_PATIENT_PASSWORD } from '../config/patientAuthDemo.js';
import { genId } from '../utils/id.js';
import { formatRmInput, nextAutoRm, normRmKey } from '../utils/patientRm.js';

const HemodialisaDataContext = createContext(null);

export function HemodialisaDataProvider({ children }) {
  const [machines, setMachines] = useState(initialMachines);
  const [bookings, setBookings] = useState(initialBookings);
  const [stats] = useState(initialStats);
  const [waitingList, setWaitingList] = useState(initialWaitingList);
  const [patients, setPatients] = useState(initialPatients);
  const [toast, setToast] = useState({ message: '', type: 'info' });

  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast({ message: '', type: 'info' }), 4000);
  }, []);

  const dismissToast = useCallback(() => {
    setToast({ message: '', type: 'info' });
  }, []);

  /**
   * Daftar pasien baru. Tanpa `rm` → RM otomatis. Dengan `rm` → input staf (harus unik).
   * @returns {{ ok: true, rm: string, patient: object } | { ok: false, error: string }}
   */
  const addPatient = useCallback(
    input => {
      const name = String(input?.name || '').trim();
      if (!name) return { ok: false, error: 'Nama wajib diisi.' };
      const phone = String(input?.phone ?? '').trim() || '-';
      const explicitRm = String(input?.rm ?? '').trim();
      const pwdIn = String(input?.password ?? '').trim();
      const storedPwd =
        pwdIn.length >= 6 ? pwdIn : DEMO_PATIENT_PASSWORD;

      let outcome = { ok: false, error: 'Gagal menyimpan.' };

      setPatients(prev => {
        if (explicitRm) {
          const rmFormatted = formatRmInput(explicitRm);
          if (!rmFormatted) {
            outcome = { ok: false, error: 'No. RM tidak valid.' };
            return prev;
          }
          const nk = normRmKey(rmFormatted);
          if (prev.some(p => normRmKey(p.rm) === nk)) {
            outcome = { ok: false, error: 'No. RM sudah terdaftar.' };
            return prev;
          }
          const row = {
            id: genId('P'),
            rm: rmFormatted,
            name,
            phone,
            password: storedPwd,
            registeredAt: new Date().toISOString(),
          };
          outcome = { ok: true, rm: row.rm, patient: row };
          return [...prev, row];
        }
        const rm = nextAutoRm(prev, bookings, waitingList);
        const row = {
          id: genId('P'),
          rm,
          name,
          phone,
          password: storedPwd,
          registeredAt: new Date().toISOString(),
        };
        outcome = { ok: true, rm: row.rm, patient: row };
        return [...prev, row];
      });

      return outcome;
    },
    [bookings, waitingList]
  );

  /**
   * @returns {{ ok: true } | { ok: false, error: string }}
   */
  const updatePatient = useCallback((id, patch) => {
    let outcome = { ok: false, error: 'Pasien tidak ditemukan.' };

    setPatients(prev => {
      const idx = prev.findIndex(p => p.id === id);
      if (idx === -1) {
        outcome = { ok: false, error: 'Pasien tidak ditemukan.' };
        return prev;
      }
      const cur = prev[idx];
      const name = patch.name != null ? String(patch.name).trim() : cur.name;
      if (!name) {
        outcome = { ok: false, error: 'Nama wajib diisi.' };
        return prev;
      }
      const phone = patch.phone != null ? String(patch.phone).trim() || '-' : cur.phone;

      let rm = cur.rm;
      if (patch.rm != null) {
        const rmFormatted = formatRmInput(patch.rm);
        if (!rmFormatted) {
          outcome = { ok: false, error: 'No. RM tidak valid.' };
          return prev;
        }
        const nk = normRmKey(rmFormatted);
        if (prev.some((p, i) => i !== idx && normRmKey(p.rm) === nk)) {
          outcome = { ok: false, error: 'No. RM sudah dipakai pasien lain.' };
          return prev;
        }
        rm = rmFormatted;
      }

      let password = cur.password ?? DEMO_PATIENT_PASSWORD;
      if (patch.password !== undefined) {
        const pw = String(patch.password).trim();
        if (pw.length > 0) {
          if (pw.length < 6) {
            outcome = { ok: false, error: 'Kata sandi minimal 6 karakter.' };
            return prev;
          }
          password = pw;
        }
      }

      const next = [...prev];
      next[idx] = { ...cur, name, phone, rm, password };
      outcome = { ok: true };
      return next;
    });

    return outcome;
  }, []);

  const removePatient = useCallback(id => {
    setPatients(prev => prev.filter(p => p.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      machines,
      setMachines,
      bookings,
      setBookings,
      stats,
      waitingList,
      setWaitingList,
      patients,
      setPatients,
      addPatient,
      updatePatient,
      removePatient,
      toast,
      showToast,
      dismissToast,
    }),
    [
      machines,
      bookings,
      stats,
      waitingList,
      patients,
      addPatient,
      updatePatient,
      removePatient,
      toast,
      showToast,
      dismissToast,
    ]
  );

  return <HemodialisaDataContext.Provider value={value}>{children}</HemodialisaDataContext.Provider>;
}

export function useHemodialisaData() {
  const ctx = useContext(HemodialisaDataContext);
  if (!ctx) throw new Error('useHemodialisaData harus dipakai di dalam HemodialisaDataProvider');
  return ctx;
}
