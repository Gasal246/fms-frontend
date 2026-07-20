import { useSelector } from 'react-redux';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { ROLES } from '../utils/constants';

export default function KitchenRoleBoundary() {
  const role = useSelector((state) => state.auth.selectedRole?.role_slug);
  const location = useLocation();
  if (role === ROLES.ROLE_KITCHEN_MANAGER && location.pathname !== '/' && !location.pathname.startsWith('/kitchen')) {
    return <Navigate to="/kitchen/dashboard" replace />;
  }
  return <Outlet />;
}
