import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  DEMO_PATIENT_PASSWORD,
  PATIENT_AUTH_STORAGE_KEY,
} from '../config/patientAuthDemo.js';
import { useHemodialisaData } from './HemodialisaDataContext.jsx';
import { normRmKey } from '../utils/patientRm.js';

function readStoredSession() {
  if (typeof sessionStorage === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(PATIENT_AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.rm && parsed?.name) return parsed;
    return null;
  } catch {
    return null;
  }
}

const PatientAuthContext = createContext(null);

export function PatientAuthProvider({ children }) {
  const { patients } = useHemodialisaData();
  const patientsRef = useRef(patients);
  patientsRef.current = patients;

  const [session, setSession] = useState(readStoredSession);

  const loginPatient = useCallback((rmInput, password) => {
    const key = normRmKey(rmInput);
    if (!key) {
      return { ok: false, error: 'Masukkan Nomor Rekam Medis.' };
    }
    const patient = patientsRef.current.find(p => normRmKey(p.rm) === key);
    if (!patient) {
      return {
        ok: false,
        error: 'No. RM tidak terdaftar. Daftar dulu di Registrasi pasien atau hubungi loket.',
      };
    }
    const expectedPassword =
      patient.password != null && String(patient.password).length > 0
        ? patient.password
        : DEMO_PATIENT_PASSWORD;
    if (password !== expectedPassword) {
      return { ok: false, error: 'Kata sandi salah.' };
    }
    const payload = { rm: patient.rm, name: patient.name };
    sessionStorage.setItem(PATIENT_AUTH_STORAGE_KEY, JSON.stringify(payload));
    setSession(payload);
    return { ok: true };
  }, []);

  const logoutPatient = useCallback(() => {
    sessionStorage.removeItem(PATIENT_AUTH_STORAGE_KEY);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      patientSession: session,
      isPatientLoggedIn: !!session,
      loginPatient,
      logoutPatient,
    }),
    [session, loginPatient, logoutPatient]
  );

  return <PatientAuthContext.Provider value={value}>{children}</PatientAuthContext.Provider>;
}

export function usePatientAuth() {
  const ctx = useContext(PatientAuthContext);
  if (!ctx) throw new Error('usePatientAuth harus dipakai di dalam PatientAuthProvider');
  return ctx;
}
