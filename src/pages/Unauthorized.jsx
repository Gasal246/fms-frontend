import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../features/auth/authThunk';
import { ROLES } from '../utils/constants';

const Unauthorized = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { selectedRole } = useSelector((state) => state.auth);

    const handleHomeClick = async () => {
        // Determine if the user has access to the home '/' route.
        // According to AppRouter, only CLIENT_ADMIN and COORDINATOR have access.
        const allowedRolesForHome = [ROLES.ROLE_CLIENT_ADMIN, ROLES.ROLE_COORDINATOR];
        
        if (selectedRole && allowedRolesForHome.includes(selectedRole.role_slug)) {
            navigate('/', { replace: true });
        } else {
            // If they don't have access to home, redirect them to login
            await dispatch(logoutUser());
            navigate('/login', { replace: true });
        }
    };

    return (
        <main className="bg-white dark:bg-gray-900 h-screen flex flex-col justify-center items-center px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full text-center space-y-8">
                {/* Icon */}
                <div className="flex justify-center mb-8">
                    <div className="w-24 h-24 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                        <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                    </div>
                </div>

                <div>
                    <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight sm:text-5xl">
                        403
                    </h1>
                    <h2 className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                        Access Denied
                    </h2>
                    <p className="mt-4 text-base text-gray-500 dark:text-gray-400">
                        You do not have permission to access the requested page. Please check your credentials or return to a safe place.
                    </p>
                </div>

                <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button
                        onClick={() => navigate(-1)}
                        className="btn bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-800 dark:text-gray-100 px-6 py-3 rounded-lg shadow-sm transition w-full sm:w-auto"
                    >
                        Go Back
                    </button>
                    <button
                        onClick={handleHomeClick}
                        className="btn bg-violet-500 hover:bg-violet-600 text-white px-6 py-3 rounded-lg shadow-sm transition w-full sm:w-auto"
                    >
                        Go Back to Home
                    </button>
                </div>
            </div>
        </main>
    );
};

export default Unauthorized;
