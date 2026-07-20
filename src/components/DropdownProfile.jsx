import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Transition from '../utils/Transition';
import { logoutUser } from '../features/auth/authSlice';
import { fetchUserProfile } from '../features/user/userThunk';
import ModalBasic from './ModalBasic';
import { useToast } from '../context/ToastContext';

import UserAvatar from '../images/user-avatar-32.png';

function DropdownProfile({
  align
}) {

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();

  const trigger = useRef(null);
  const dropdown = useRef(null);

  const { profile: user } = useSelector((state) => state.user);
  const { selectedRole } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!user) {
      dispatch(fetchUserProfile());
    }
  }, [dispatch, user]);

  // Open logout confirmation modal
  const handleLogout = () => {
    setDropdownOpen(false);
    setLogoutModalOpen(true);
  };

  // Confirm and perform logout
  const confirmLogout = async () => {
    setLogoutModalOpen(false);
    await dispatch(logoutUser());
    toast.success("Logout successful!");
    navigate('/login');
  };

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!dropdown.current) return;
      if (!dropdownOpen || dropdown.current.contains(target) || trigger.current.contains(target)) return;
      setDropdownOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!dropdownOpen || keyCode !== 27) return;
      setDropdownOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  });

  return (
    <>
      <div className="relative inline-flex">
        <button
          ref={trigger}
          className="inline-flex justify-center items-center group"
          aria-haspopup="true"
          onClick={() => setDropdownOpen(!dropdownOpen)}
          aria-expanded={dropdownOpen}
        >
          <img className="w-8 h-8 rounded-full" src={UserAvatar} width="32" height="32" alt="User" />
          <div className="flex items-center truncate">
            <span className="truncate ml-2 text-sm font-medium text-gray-600 dark:text-gray-100 group-hover:text-gray-800 dark:group-hover:text-white">
              {user?.full_name || user?.name || user?.contact_person || 'Loading...'}
            </span>
            <svg className="w-3 h-3 shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500" viewBox="0 0 12 12">
              <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
            </svg>
          </div>
        </button>

        <Transition
          className={`origin-top-right z-10 absolute top-full min-w-44 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 py-1.5 rounded-lg shadow-lg overflow-hidden mt-1 ${align === 'right' ? 'right-0' : 'left-0'}`}
          show={dropdownOpen}
          enter="transition ease-out duration-200 transform"
          enterStart="opacity-0 -translate-y-2"
          enterEnd="opacity-100 translate-y-0"
          leave="transition ease-out duration-200"
          leaveStart="opacity-100"
          leaveEnd="opacity-0"
        >
          <div
            ref={dropdown}
            onFocus={() => setDropdownOpen(true)}
            onBlur={() => setDropdownOpen(false)}
          >
            <Link
              to={selectedRole?.role_slug === 'ROLE_KITCHEN_MANAGER' ? '/kitchen/profile' : '/client/profile'}
              onClick={() => setDropdownOpen(false)}
              className="block pt-0.5 pb-2 px-3 mb-1 border-b border-gray-200 dark:border-gray-700/60 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors duration-150 cursor-pointer"
            >
              <div className="font-medium text-gray-800 dark:text-gray-100 truncate">{user?.full_name || user?.name || 'User'}</div>
              <div className="text-[10px] text-gray-500 dark:text-gray-400 italic font-medium truncate">
                {selectedRole?.name || 'No Role'}
              </div>
            </Link>
            <ul>

              <li>
                <button
                  className="font-medium text-sm text-violet-500 hover:text-violet-600 dark:hover:text-violet-400 flex items-center py-1 px-3 w-full text-left"
                  onClick={handleLogout}
                >
                  Sign Out
                </button>
              </li>
            </ul>
          </div>
        </Transition>
      </div>

      {/* Sign Out Confirmation Modal */}
      <ModalBasic
        id="logout-modal"
        modalOpen={logoutModalOpen}
        setModalOpen={setLogoutModalOpen}
      >
        <div className="p-6">
          <div className="text-center">
            {/* Danger Icon */}
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 dark:bg-red-900/30 text-red-500 mb-4 shadow-sm border border-red-100 dark:border-red-800/50">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>

            {/* Title & Description */}
            <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">Sign Out</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-8 max-w-[280px] mx-auto">
              Are you sure you want to sign out? You will need to enter your credentials again to access your account.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row-reverse gap-3">
              <button
                className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-red-500/20 active:scale-95"
                onClick={confirmLogout}
              >
                Yes, Sign Out
              </button>
              <button
                className="flex-1 px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-semibold text-sm transition-all duration-200 active:scale-95"
                onClick={() => setLogoutModalOpen(false)}
              >
                Stay Logged In
              </button>
            </div>
          </div>
        </div>
      </ModalBasic>
    </>
  );
}

export default DropdownProfile;
