import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Hospital, LogIn, LogOut, ScanLine, User, UserPlus } from 'lucide-react';
import { usePatientAuth } from '../context/PatientAuthContext.jsx';

export default function GuestLayout() {
  const navigate = useNavigate();
  const { isPatientLoggedIn, patientSession, logoutPatient } = usePatientAuth();

  function handlePatientLogout() {
    logoutPatient();
    navigate('/login?as=pasien', { replace: true });
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-3 py-3 border-b border-slate-100">
            <div className="bg-teal-600 rounded-xl p-1.5">
              <Hospital size={20} className="text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 leading-tight">HD Fast Track</h1>
              <p className="text-xs text-slate-400">RSUD Kab. Temanggung</p>
            </div>
            <div className="ml-auto flex items-center gap-2 flex-wrap justify-end">
              {isPatientLoggedIn ? (
                <>
                  <span className="hidden sm:inline max-w-[10rem] truncate text-xs text-teal-800 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded-full font-medium" title={patientSession.name}>
                    {patientSession.name}
                  </span>
                  <button
                    type="button"
                    onClick={handlePatientLogout}
                    className="flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-red-700 border border-slate-200 hover:border-red-200 bg-white px-2 py-1 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
                  >
                    <LogOut size={14} aria-hidden="true" />
                    Keluar pasien
                  </button>
                </>
              ) : (
                <span className="hidden sm:flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" aria-hidden="true" />
                  Tamu
                </span>
              )}
            </div>
          </div>
          <nav aria-label="Navigasi tamu" className="flex flex-wrap items-center gap-2 py-2">
            <NavLink
              to="/pasien"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold min-h-[44px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                  isActive ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <User size={16} aria-hidden="true" />
              <span className="sm:hidden">Pasien</span>
              <span className="hidden sm:inline">Portal Pasien</span>
            </NavLink>
            <NavLink
              to="/pasien/daftar"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold min-h-[44px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                  isActive ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <UserPlus size={16} aria-hidden="true" />
              <span className="sm:hidden">Daftar</span>
              <span className="hidden sm:inline">Daftar pasien</span>
            </NavLink>
            <NavLink
              to="/kiosk"
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-semibold min-h-[44px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                  isActive ? 'bg-blue-700 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <ScanLine size={16} aria-hidden="true" />
              <span className="sm:hidden">Kiosk</span>
              <span className="hidden sm:inline">Kiosk Check-In</span>
            </NavLink>
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `ml-auto flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold min-h-[44px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                  isActive ? 'bg-slate-800 text-white' : 'bg-slate-800 text-white hover:bg-slate-700'
                }`
              }
            >
              <LogIn size={16} aria-hidden="true" />
              Masuk
            </NavLink>
          </nav>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
