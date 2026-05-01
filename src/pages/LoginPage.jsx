import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Hospital, LogIn, Shield, Stethoscope, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { usePatientAuth } from '../context/PatientAuthContext.jsx';
import { DEMO_USERNAME } from '../config/authDemo.js';
import { DEMO_PATIENT_PASSWORD } from '../config/patientAuthDemo.js';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const { isPatientLoggedIn, loginPatient } = usePatientAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const isPatientTab = searchParams.get('as') === 'pasien';

  const staffFrom =
    location.state?.from && location.state.from !== '/login' ? location.state.from : '/admin';
  const patientFrom =
    location.state?.from && location.state.from !== '/login' && location.state.from !== '/pasien/login'
      ? location.state.from
      : '/pasien';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rm, setRm] = useState('');
  const [patientPassword, setPatientPassword] = useState('');
  const [staffError, setStaffError] = useState('');
  const [patientError, setPatientError] = useState('');

  if (isPatientTab && isPatientLoggedIn) {
    return <Navigate to={patientFrom} replace />;
  }
  if (!isPatientTab && isAuthenticated) {
    return <Navigate to={staffFrom === '/login' ? '/admin' : staffFrom} replace />;
  }

  function setTabPatient() {
    setSearchParams({ as: 'pasien' }, { replace: true });
  }

  function setTabStaff() {
    setSearchParams({}, { replace: true });
  }

  function handleStaffSubmit(e) {
    e.preventDefault();
    setStaffError('');
    const ok = login(username.trim(), password);
    if (!ok) {
      setStaffError('Nama pengguna atau kata sandi tidak valid.');
      return;
    }
    navigate(staffFrom, { replace: true });
  }

  function handlePatientSubmit(e) {
    e.preventDefault();
    setPatientError('');
    const result = loginPatient(rm.trim(), patientPassword);
    if (!result.ok) {
      setPatientError(result.error || 'Login gagal.');
      return;
    }
    navigate(patientFrom, { replace: true });
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-slate-100">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex rounded-2xl bg-teal-600 p-3 mb-3">
            <Hospital className="text-white w-10 h-10" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-black text-slate-800">Masuk HD Fast Track</h1>
          <p className="text-sm text-slate-500 mt-1">RSUD Kab. Temanggung — prototipe</p>
        </div>

        <div
          className="flex rounded-xl border border-slate-200 bg-slate-100/80 p-1 mb-4 shadow-inner"
          role="tablist"
          aria-label="Jenis akun"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isPatientTab}
            onClick={setTabStaff}
            className={`flex-1 flex items-center justify-center gap-2 min-h-[44px] rounded-lg text-sm font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
              !isPatientTab ? 'bg-slate-800 text-white shadow-sm' : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <Stethoscope size={16} aria-hidden="true" />
            Staf
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isPatientTab}
            onClick={setTabPatient}
            className={`flex-1 flex items-center justify-center gap-2 min-h-[44px] rounded-lg text-sm font-bold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
              isPatientTab ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-white/60'
            }`}
          >
            <User size={16} aria-hidden="true" />
            Pasien
          </button>
        </div>

        {!isPatientTab ? (
          <form
            onSubmit={handleStaffSubmit}
            className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4"
            noValidate
            role="tabpanel"
            aria-label="Login staf"
          >
            <h2 className="text-lg font-bold text-slate-800 sr-only">Masuk akun staf</h2>
            {staffError && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2" role="alert">
                {staffError}
              </p>
            )}

            <div>
              <label htmlFor="login-username" className="block text-sm font-semibold text-slate-700 mb-1">
                Nama pengguna
              </label>
              <input
                id="login-username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                required
              />
            </div>
            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-slate-700 mb-1">
                Kata sandi
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                required
              />
            </div>

            <p className="text-xs text-slate-500">
              Demo: pengguna <span className="font-mono font-semibold">{DEMO_USERNAME}</span> / sandi sama dengan pengguna.
            </p>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-teal-600 text-white font-bold text-base hover:bg-teal-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 flex items-center justify-center gap-2"
            >
              <LogIn size={20} aria-hidden="true" />
              Masuk sebagai staf
            </button>

            <p className="text-center text-sm">
              <button
                type="button"
                onClick={setTabPatient}
                className="text-teal-600 font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-teal-500 rounded"
              >
                Masuk sebagai pasien
              </button>
              {' · '}
              <Link
                to="/pasien"
                className="text-slate-600 font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-teal-500 rounded"
              >
                Portal pasien
              </Link>
            </p>
          </form>
        ) : (
          <form
            onSubmit={handlePatientSubmit}
            className="bg-white rounded-2xl border border-slate-200 shadow-lg p-6 space-y-4"
            noValidate
            role="tabpanel"
            aria-label="Login pasien"
          >
            <h2 className="text-lg font-bold text-slate-800 sr-only">Masuk portal pasien</h2>
            {patientError && (
              <p
                className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-start gap-2"
                role="alert"
              >
                <AlertCircle className="shrink-0 mt-0.5" size={16} aria-hidden="true" />
                {patientError}
              </p>
            )}

            <div>
              <label htmlFor="patient-rm" className="block text-sm font-semibold text-slate-700 mb-1">
                Nomor Rekam Medis
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                  <Shield size={16} aria-hidden="true" />
                </span>
                <input
                  id="patient-rm"
                  type="text"
                  autoComplete="username"
                  placeholder="Contoh: RM-9901"
                  value={rm}
                  onChange={e => setRm(e.target.value)}
                  className="w-full min-h-[48px] pl-9 pr-3 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="patient-password" className="block text-sm font-semibold text-slate-700 mb-1">
                Kata sandi pasien
              </label>
              <input
                id="patient-password"
                type="password"
                autoComplete="current-password"
                value={patientPassword}
                onChange={e => setPatientPassword(e.target.value)}
                className="w-full min-h-[48px] px-3 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                required
              />
              <p className="text-xs text-slate-500 mt-1">
                Gunakan kata sandi yang Anda buat saat registrasi. Pasien contoh (RM demo) memakai sandi{' '}
                <span className="font-mono font-semibold">{DEMO_PATIENT_PASSWORD}</span>.
              </p>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-teal-600 text-white font-bold text-base hover:bg-teal-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 flex items-center justify-center gap-2"
            >
              <LogIn size={20} aria-hidden="true" />
              Masuk sebagai pasien
            </button>

            <p className="text-center text-sm text-slate-600">
              <Link to="/pasien/daftar" className="text-emerald-700 font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-teal-500 rounded">
                Belum punya No. RM? Daftar pasien
              </Link>
            </p>
            <p className="text-center text-sm text-slate-600">
              <button
                type="button"
                onClick={setTabStaff}
                className="text-slate-700 font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-teal-500 rounded"
              >
                Masuk sebagai staf
              </button>
              {' · '}
              <Link to="/kiosk" className="text-teal-600 font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-teal-500 rounded">
                Kiosk Check-In
              </Link>
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
