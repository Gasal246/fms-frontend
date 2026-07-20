import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';
import Dashboard from '../pages/Dashboard';
import { ROLES } from '../utils/constants';

export default function RoleHome() {
  const role = useSelector((state) => state.auth.selectedRole?.role_slug);
  if (role === ROLES.ROLE_KITCHEN_MANAGER) return <Navigate to="/kitchen/dashboard" replace />;
  return <Dashboard />;
}
