import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { usePatientAuth } from '../context/PatientAuthContext.jsx';

export default function PatientProtectedRoute() {
  const { isPatientLoggedIn } = usePatientAuth();
  const location = useLocation();

  if (!isPatientLoggedIn) {
    return <Navigate to="/login?as=pasien" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
