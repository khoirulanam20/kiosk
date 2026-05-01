import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ExternalLink, Hospital, LogOut, Monitor, Stethoscope, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function StaffLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-center gap-3 py-3">
            <div className="bg-teal-600 rounded-xl p-1.5">
              <Hospital size={20} className="text-white" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 leading-tight">HD Fast Track — Staf</h1>
              <p className="text-xs text-slate-400">RSUD Kab. Temanggung</p>
            </div>
            <nav className="ml-auto flex flex-wrap items-center gap-2">
              <NavLink
                to="/admin"
                end
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold min-h-[44px] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 ${
                    isActive ? 'bg-slate-800 text-white' : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Stethoscope size={16} aria-hidden="true" />
                Admin
              </NavLink>
              <Link
                to="/pasien"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold min-h-[44px] text-slate-600 hover:bg-slate-100 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
              >
                <User size={16} aria-hidden="true" />
                Lihat portal pasien
              </Link>
              <a
                href="/monitor"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold min-h-[44px] text-slate-600 hover:bg-slate-100 border border-slate-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2"
                aria-label="Buka monitor status mesin HD di jendela baru (layar terpisah)"
              >
                <Monitor size={16} aria-hidden="true" />
                <span className="hidden sm:inline">Monitor mesin HD</span>
                <span className="sm:hidden">Monitor</span>
                <ExternalLink size={14} className="opacity-60 shrink-0" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/kiosk', { replace: true });
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold min-h-[44px] bg-red-600 text-white hover:bg-red-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
              >
                <LogOut size={16} aria-hidden="true" />
                Keluar
              </button>
            </nav>
          </div>
        </div>
      </header>
      <Outlet />
    </div>
  );
}
