import { useEffect } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { PuffLoader } from 'react-spinners';
import { fetchUserPermissions } from '../features/auth/authSlice';
import { ROLES } from '../utils/constants';

const ProtectedRoute = ({ allowedRoles, requiredPermission }) => {
    const dispatch = useDispatch();
    const { isAuthenticated, permissions, permissionsLoaded, status, selectedRole } = useSelector((state) => state.auth);
    const roleSlug = selectedRole?.role_slug;

    useEffect(() => {
        if (isAuthenticated && !permissionsLoaded && status !== 'loading' && status !== 'failed') {
            dispatch(fetchUserPermissions());
        }
    }, [isAuthenticated, permissionsLoaded, status, dispatch]);

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    if (!permissionsLoaded) {
        if (status === 'failed') {
            return (
                <div className="flex h-screen w-screen flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 px-4 text-center">
                    <div className="max-w-md p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600 dark:text-red-400">
                            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">
                            Failed to load permissions
                        </h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                            There was an error retrieving your security credentials. Please check your internet connection and try again.
                        </p>
                        <button
                            onClick={() => dispatch(fetchUserPermissions())}
                            className="w-full py-2.5 px-4 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 cursor-pointer"
                        >
                            Retry Loading
                        </button>
                    </div>
                </div>
            );
        }

        return (
            <div className="app-loader">
                <PuffLoader color="#8470ff" speedMultiplier={2} />
            </div>
        );
    }

    // Check Role Access
    if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(roleSlug)) {
        return <Navigate to="/unauthorized" replace />;
    }

    // Check Permission Access
    if (requiredPermission && roleSlug !== ROLES.ROLE_CLIENT_ADMIN && (!permissions || !permissions.includes(requiredPermission))) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;

