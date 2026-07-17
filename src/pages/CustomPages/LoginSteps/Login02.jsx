import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { login, setUser, setSelectedRole, clearAvailableRoles } from "../../../features/auth/authSlice";

import { ROLE_LABELS, ROLES } from "../../../utils/constants";

const getRoleId = (role) => role._id || role.id || role;

function Login02() {
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const roleGroupRef = useRef(null);
  const navigate = useNavigate();
  const { user: email, isAuthenticated, availableRoles } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    if (availableRoles && availableRoles.length > 0 && !selectedRoleId) {
      // Set the first role ID as default
      const firstRoleId = getRoleId(availableRoles[0]);
      setSelectedRoleId(firstRoleId);
    }
  }, [availableRoles, selectedRoleId]);

  useEffect(() => {
    if (availableRoles?.length > 1) {
      roleGroupRef.current?.focus({ preventScroll: true });
    }
  }, [availableRoles]);

  const handleRoleKeyDown = (event) => {
    if (!availableRoles || availableRoles.length <= 1 || !["ArrowUp", "ArrowDown"].includes(event.key)) return;

    event.preventDefault();
    const currentIndex = availableRoles.findIndex((role) => getRoleId(role) === selectedRoleId);
    const direction = event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (Math.max(currentIndex, 0) + direction + availableRoles.length) % availableRoles.length;

    setSelectedRoleId(getRoleId(availableRoles[nextIndex]));
  };

  useEffect(() => {
    window.addEventListener("keydown", handleRoleKeyDown);
    return () => window.removeEventListener("keydown", handleRoleKeyDown);
  }, [availableRoles, selectedRoleId]);

  useLayoutEffect(() => {
    if (isAuthenticated) {
      navigate("/", { replace: true });
      return;
    }
    if (!email) {
      navigate("/login", { replace: true });
    }
  }, [email, isAuthenticated, navigate]);

  const handlesubmit = () => {
    // Correctly find the full role object to extract both name and ID
    const roleToStore = availableRoles.find(r => (r._id === selectedRoleId || r.id === selectedRoleId || r === selectedRoleId)) || selectedRoleId;

    // Store ID, Name, slug, and userId in Redux
    const roleId = roleToStore._id || roleToStore.id || selectedRoleId;
    const slug = roleToStore.slug || roleToStore.role_slug || roleToStore;
    const user_id = roleToStore.user_id || null;
    const roleName = roleToStore.name || ROLE_LABELS[slug] || roleId;

    dispatch(setSelectedRole({
      id: roleId,
      name: roleName,
      role_slug: slug,
      user_id: user_id
    }));
    
    navigate("/onboarding-03");
  };

  useEffect(() => {
    const handleEnterKey = (event) => {
      if (event.key !== "Enter" || !selectedRoleId) return;

      event.preventDefault();
      handlesubmit();
    };

    window.addEventListener("keydown", handleEnterKey);
    return () => window.removeEventListener("keydown", handleEnterKey);
  }, [selectedRoleId, availableRoles]);

  return (
    <main className="bg-white dark:bg-gray-900">
      <div className="relative flex justify-center">
        {/* Content */}
        <div className="w-full md:w-1/2">
          <div className="min-h-[100dvh] h-full flex flex-col after:flex-1">
            <div className="flex-1">
              {/* Header */}
              <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
                {/* Logo */}
                <Link className="block" to="/">
                  <svg className="fill-violet-500" xmlns="http://www.w3.org/2000/svg" width={32} height={32}>
                    <path d="M31.956 14.8C31.372 6.92 25.08.628 17.2.044V5.76a9.04 9.04 0 0 0 9.04 9.04h5.716ZM14.8 26.24v5.716C6.92 31.372.63 25.08.044 17.2H5.76a9.04 9.04 0 0 1 9.04 9.04Zm11.44-9.04h5.716c-.584 7.88-6.876 14.172-14.756 14.756V26.24a9.04 9.04 0 0 1 9.04-9.04ZM.044 14.8C.63 6.92 6.92.628 14.8.044V5.76a9.04 9.04 0 0 1-9.04 9.04H.044Z" />
                  </svg>
                </Link>
              </div>
              {/* Progress bar */}
              <div className="px-4 pt-12 pb-8">
                <div className="max-w-md mx-auto w-full">
                  <div className="relative">
                    <div className="absolute left-0 top-1/2 -mt-px w-full h-0.5 bg-gray-200 dark:bg-gray-700/60" aria-hidden="true"></div>
                    <ul className="relative flex justify-between w-full">
                      <li>
                        <Link
                          className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold bg-violet-500 text-white"
                        >
                          1
                        </Link>
                      </li>
                      <li>
                        <Link
                          className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold bg-violet-500 text-white"
                        >
                          2
                        </Link>
                      </li>
                      <li>
                        <Link
                          className="flex items-center justify-center w-6 h-6 rounded-full text-xs font-semibold bg-white dark:bg-gray-900 text-gray-500 dark:text-gray-400"
                        >
                          3
                        </Link>
                      </li>

                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-4 py-8">
              <div className="max-w-md mx-auto">
                <h1 className="text-3xl text-gray-800 dark:text-gray-100 font-bold mb-6 flex justify-center">Select Your Role</h1>
                {/* Form */}
                <form onSubmit={(e) => e.preventDefault()}>

                  <div
                    ref={roleGroupRef}
                    className="space-y-3 mb-8 outline-none"
                    role="radiogroup"
                    aria-label="Available roles"
                    tabIndex={availableRoles?.length > 1 ? 0 : -1}
                  >
                    {availableRoles && availableRoles.length > 0 ? (
                      availableRoles.map((role, index) => {
                        const roleId = getRoleId(role);
                        const roleName = role.name || role.role_name || (typeof role === 'string' ? role : 'Unknown Role');
                        return (
                          <label
                            key={index} className="relative block cursor-pointer">
                            <input
                              type="radio"
                              name="radio-buttons"
                              className="peer sr-only"
                              value={roleId}
                              checked={roleId === selectedRoleId}
                              onChange={() => setSelectedRoleId(roleId)}
                              tabIndex={availableRoles.length > 1 ? -1 : 0}
                            />
                            <div className={`flex items-center justify-center bg-white text-sm font-medium text-gray-800 dark:text-gray-100 p-4 rounded-lg dark:bg-gray-800 border-2 shadow-xs transition ${roleId === selectedRoleId
                              ? "border-violet-500"
                              : "border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600"
                              }`}>
                              <span>{roleName}</span>
                            </div>
                          </label>
                        )
                      })
                    ) : (
                      <div className="text-center text-gray-500 py-4 dark:text-gray-400">
                        No rules available.
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => handlesubmit()}
                      disabled={!selectedRoleId}
                      className={`btn ml-auto ${selectedRoleId
                        ? "bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-700 dark:text-gray-400"
                        }`}
                    >
                      Next Step
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>

        {/* Image */}

      </div>
    </main>
  );
}

export default Login02;
