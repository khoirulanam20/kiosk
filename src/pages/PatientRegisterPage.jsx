import { Link } from 'react-router-dom';
import { Hospital, LogIn } from 'lucide-react';
import PatientRegistrationForm from '../components/patient/PatientRegistrationForm.jsx';

export default function PatientRegisterPage() {
  return (
    <main className="max-w-lg mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <div className="inline-flex rounded-2xl bg-teal-600 p-3 mb-3">
          <Hospital className="text-white w-10 h-10" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-black text-slate-800">Registrasi pasien</h1>
        <p className="text-sm text-slate-500 mt-1">HD Fast Track — RSUD Kab. Temanggung</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6">
        <PatientRegistrationForm variant="portal" />
        <p className="text-center text-sm text-slate-600 mt-6 pt-6 border-t border-slate-100">
          Sudah punya No. RM?{' '}
          <Link
            to="/login?as=pasien"
            className="inline-flex items-center gap-1 text-teal-600 font-bold hover:underline focus:outline-none focus:ring-2 focus:ring-teal-500 rounded"
          >
            <LogIn size={16} aria-hidden="true" />
            Masuk portal pasien
          </Link>
        </p>
      </div>
    </main>
  );
}
