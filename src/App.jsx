import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import { PatientAuthProvider } from './context/PatientAuthContext.jsx';
import { HemodialisaDataProvider, useHemodialisaData } from './context/HemodialisaDataContext.jsx';
import Toast from './components/common/Toast.jsx';
import GuestLayout from './layouts/GuestLayout.jsx';
import StaffLayout from './layouts/StaffLayout.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import PatientProtectedRoute from './routes/PatientProtectedRoute.jsx';
import PatientPage from './pages/PatientPage.jsx';
import PatientRegisterPage from './pages/PatientRegisterPage.jsx';
import KioskPage from './pages/KioskPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import MonitorPage from './pages/MonitorPage.jsx';

function ToastBridge() {
  const { toast, dismissToast } = useHemodialisaData();
  return <Toast message={toast.message} type={toast.type} onClose={dismissToast} />;
}

export default function App() {
  return (
    <HemodialisaDataProvider>
      <AuthProvider>
        <PatientAuthProvider>
          <Routes>
            <Route path="/" element={<Navigate to="/kiosk" replace />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/pasien/login" element={<Navigate to="/login?as=pasien" replace />} />
            <Route path="/kiosk" element={<KioskPage />} />
            <Route path="/monitor" element={<MonitorPage />} />
            <Route element={<GuestLayout />}>
              <Route path="/pasien/daftar" element={<PatientRegisterPage />} />
              <Route element={<PatientProtectedRoute />}>
                <Route path="/pasien" element={<PatientPage />} />
              </Route>
            </Route>
            <Route element={<ProtectedRoute />}>
              <Route element={<StaffLayout />}>
                <Route path="/admin" element={<AdminPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/kiosk" replace />} />
          </Routes>
          <ToastBridge />
        </PatientAuthProvider>
      </AuthProvider>
    </HemodialisaDataProvider>
  );
}
