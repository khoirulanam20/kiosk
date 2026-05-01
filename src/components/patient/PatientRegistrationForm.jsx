import { useState } from 'react';
import { AlertCircle, UserPlus } from 'lucide-react';
import { useHemodialisaData } from '../../context/HemodialisaDataContext.jsx';

const MIN_PASSWORD = 6;

/**
 * @param {'portal' | 'kiosk'} variant
 * @param {(result: { rm: string, name: string, patient: object }) => void} [onSuccess]
 * @param {string} [className]
 */
export default function PatientRegistrationForm({ variant = 'portal', onSuccess, className = '' }) {
  const { addPatient, showToast } = useHemodialisaData();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const kiosk = variant === 'kiosk';

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const trimmedName = name.trim();
    const pwd = password.trim();
    const pwd2 = passwordConfirm.trim();
    if (pwd.length < MIN_PASSWORD) {
      setError(`Kata sandi minimal ${MIN_PASSWORD} karakter.`);
      return;
    }
    if (pwd !== pwd2) {
      setError('Konfirmasi kata sandi tidak sama.');
      return;
    }
    const r = addPatient({ name: trimmedName, phone: phone.trim(), password: pwd });
    if (!r.ok) {
      setError(r.error || 'Registrasi gagal.');
      return;
    }
    if (!onSuccess) {
      showToast(`No. RM Anda: ${r.rm}`, 'success');
    }
    onSuccess?.({ rm: r.rm, name: trimmedName, patient: r.patient });
    setName('');
    setPhone('');
    setPassword('');
    setPasswordConfirm('');
  }

  const labelCls = kiosk ? 'text-slate-200' : 'text-slate-700';
  const inputCls = kiosk
    ? 'w-full min-h-[48px] px-3 rounded-xl border border-slate-500 bg-slate-800/80 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-teal-400'
    : 'w-full min-h-[48px] px-3 rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500';

  return (
    <form
      onSubmit={handleSubmit}
      className={`space-y-4 ${className}`}
      noValidate
    >
      {error && (
        <p
          className={`text-sm rounded-lg px-3 py-2 flex items-start gap-2 ${
            kiosk ? 'text-red-200 bg-red-950/50 border border-red-700/60' : 'text-red-600 bg-red-50 border border-red-200'
          }`}
          role="alert"
        >
          <AlertCircle className="shrink-0 mt-0.5" size={16} aria-hidden="true" />
          {error}
        </p>
      )}

      <div>
        <label htmlFor="reg-name" className={`block text-sm font-semibold mb-1 ${labelCls}`}>
          Nama lengkap <span className="text-red-400">*</span>
        </label>
        <input
          id="reg-name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={e => setName(e.target.value)}
          className={inputCls}
          required
        />
      </div>

      <div>
        <label htmlFor="reg-phone" className={`block text-sm font-semibold mb-1 ${labelCls}`}>
          No. HP / WhatsApp
        </label>
        <input
          id="reg-phone"
          type="tel"
          autoComplete="tel"
          placeholder="Opsional"
          value={phone}
          onChange={e => setPhone(e.target.value)}
          className={inputCls}
        />
      </div>

      <div>
        <label htmlFor="reg-password" className={`block text-sm font-semibold mb-1 ${labelCls}`}>
          Kata sandi pasien <span className="text-red-400">*</span>
        </label>
        <input
          id="reg-password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          className={inputCls}
          minLength={MIN_PASSWORD}
          required
        />
        <p className={`text-xs mt-1 ${kiosk ? 'text-slate-500' : 'text-slate-500'}`}>
          Minimal {MIN_PASSWORD} karakter. Dipakai untuk login portal pasien.
        </p>
      </div>

      <div>
        <label htmlFor="reg-password-confirm" className={`block text-sm font-semibold mb-1 ${labelCls}`}>
          Konfirmasi kata sandi <span className="text-red-400">*</span>
        </label>
        <input
          id="reg-password-confirm"
          type="password"
          autoComplete="new-password"
          value={passwordConfirm}
          onChange={e => setPasswordConfirm(e.target.value)}
          className={inputCls}
          minLength={MIN_PASSWORD}
          required
        />
      </div>

      <button
        type="submit"
        className="w-full min-h-[48px] rounded-xl bg-teal-600 text-white font-bold text-base hover:bg-teal-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-300 focus:ring-offset-2 focus:ring-offset-slate-900 flex items-center justify-center gap-2"
      >
        <UserPlus size={20} aria-hidden="true" />
        Daftar
      </button>
    </form>
  );
}
