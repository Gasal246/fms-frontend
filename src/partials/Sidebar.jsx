import React, { useState, useEffect, useRef } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux"; // Import useSelector
import SidebarLinkGroup from "./SidebarLinkGroup";
import { MENUITEMS } from "./SideMenu";
import * as Icons from "lucide-react"; // Import all icons
import { ROLES } from "../utils/constants";

function Sidebar({ sidebarOpen, setSidebarOpen, variant = "default" }) {
  const location = useLocation();
  const { pathname } = location;
  const { permissions, role, selectedRole } = useSelector((state) => state.auth);
  const activeRole = selectedRole || role;


  const trigger = useRef(null);
  const sidebar = useRef(null);

  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!sidebar.current || !trigger.current) return;
      if (
        !sidebarOpen ||
        sidebar.current.contains(target) ||
        trigger.current.contains(target)
      )
        return;
      setSidebarOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  }, [sidebarOpen, setSidebarOpen]);

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [sidebarOpen, setSidebarOpen]);

  useEffect(() => {
    localStorage.setItem("sidebar-expanded", sidebarExpanded);
    if (sidebarExpanded) {
      document.querySelector("body").classList.add("sidebar-expanded");
    } else {
      document.querySelector("body").classList.remove("sidebar-expanded");
    }
  }, [sidebarExpanded]);

  // Helper to get Icon component
  const getIcon = (iconName) => {
    const Icon = Icons[iconName];
    return Icon ? <Icon size={20} /> : null;
  };

  // specific check for access
  const hasAccess = (item) => {
    if (activeRole?.role_slug === ROLES.ROLE_KITCHEN_MANAGER) {
      return item.allowedRoles?.includes(ROLES.ROLE_KITCHEN_MANAGER) || false;
    }

    if (item.allowedRoles && !item.allowedRoles.includes(activeRole?.role_slug)) {
      return false;
    }

    if (activeRole?.role_slug === ROLES.ROLE_CLIENT_ADMIN) return true;

    if (activeRole?.role_slug === 'ROLE_COMPANY') {
      if (item.companyPath) return true;
      const allowedForCompany = ['/', '/client/tenants', '/client/rooms', '/client/tenants/blocked'];
      if (item.type === 'folder') {
        return item.options?.some(opt => allowedForCompany.includes(opt.path));
      }
      return allowedForCompany.includes(item.path);
    }

    // Only ROLE_CLIENT_ADMIN can see the Sites and Country States pages
    if ((item.path === '/client/sites' || item.path === '/client/country_states') && activeRole?.role_slug !== ROLES.ROLE_CLIENT_ADMIN) {
      return false;
    }

    // Hide if the role is in restrictFrom array
    if (item.restrictFrom && item.restrictFrom.includes(activeRole?.role_slug)) {
      return false;
    }

    // If no permission is required, grant access
    if (!item.permission) return true;

    // Check if user has the required permission
    return permissions && permissions.includes(item.permission);
  };




  const renderMenuItem = (item, index, level = 0) => {
    if (!hasAccess(item)) return null;

    if (item.type === "link") {
      const targetPath = activeRole?.role_slug === 'ROLE_COMPANY' && item.companyPath ? item.companyPath : item.path;
      return (
        <li
          key={index}
          className="rounded-lg mb-0.5 last:mb-0"
        >
          <NavLink
            end
            to={targetPath}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) => {
              const isAllCompanies = item.path === '/client/companies';
              const isCompanyDetail = pathname.startsWith('/client/companies/') &&
                !pathname.includes('/tenants') &&
                !pathname.includes('/rooms');
              const isAllContracts = item.path === '/client/contracts';
              const isContractDetail = pathname.startsWith('/client/contracts/') &&
                !pathname.includes('/contracts/approvals');
              const isBulkImport = item.path === '/client/tenants/import';
              const isImportDetail = pathname.startsWith('/client/tenants/import');
              const isApmModule = targetPath.endsWith('/apm') && pathname.startsWith(targetPath);
              
              let active = isActive;
              if (targetPath.includes('?')) {
                const parts = targetPath.split('?');
                const pathNamePart = parts[0];
                const queryPart = parts[1];
                const currentSearch = location.search;
                
                const params = new URLSearchParams(queryPart);
                const currentParams = new URLSearchParams(currentSearch);
                let paramsMatch = true;
                params.forEach((value, key) => {
                  if (currentParams.get(key) !== value) {
                    paramsMatch = false;
                  }
                });
                
                active = (pathname === pathNamePart) && paramsMatch;
              }
              
              active = active || (isAllCompanies && isCompanyDetail) || (isAllContracts && isContractDetail) || (isBulkImport && isImportDetail) || isApmModule;
              
              if (item.path === '/client/contracts' && pathname.includes('/approvals')) {
                active = false;
              }

              return `block truncate transition duration-150 rounded-lg pl-3 pr-3 py-2 ${active
                ? "bg-violet-500/[0.12] dark:bg-violet-500/[0.24] text-violet-500"
                : "text-gray-800 dark:text-gray-100 hover:bg-gray-100 dark:hover:bg-gray-700/50"
                }`;
            }}
          >
            {({ isActive }) => {
              const isAllCompanies = item.path === '/client/companies';
              const isCompanyDetail = pathname.startsWith('/client/companies/') &&
                !pathname.includes('/tenants') &&
                !pathname.includes('/rooms');
              const isAllContracts = item.path === '/client/contracts';
              const isContractDetail = pathname.startsWith('/client/contracts/') &&
                !pathname.includes('/contracts/approvals');
              const isBulkImport = item.path === '/client/tenants/import';
              const isImportDetail = pathname.startsWith('/client/tenants/import');
              const isApmModule = targetPath.endsWith('/apm') && pathname.startsWith(targetPath);
              
              let active = isActive;
              if (targetPath.includes('?')) {
                const parts = targetPath.split('?');
                const pathNamePart = parts[0];
                const queryPart = parts[1];
                const currentSearch = location.search;
                
                const params = new URLSearchParams(queryPart);
                const currentParams = new URLSearchParams(currentSearch);
                let paramsMatch = true;
                params.forEach((value, key) => {
                  if (currentParams.get(key) !== value) {
                    paramsMatch = false;
                  }
                });
                
                active = (pathname === pathNamePart) && paramsMatch;
              }
              
              active = active || (isAllCompanies && isCompanyDetail) || (isAllContracts && isContractDetail) || (isBulkImport && isImportDetail) || isApmModule;
              
              if (item.path === '/client/contracts' && pathname.includes('/approvals')) {
                active = false;
              }

              return (
                <div className="flex items-center">
                  <div className={`shrink-0 ${active ? "text-violet-500" : "text-gray-400 dark:text-gray-500"}`}>
                    {getIcon(item.icon)}
                  </div>
                  <span className="text-sm font-medium ml-4 lg:opacity-0 lg:sidebar-expanded:opacity-100 2xl:opacity-100 duration-200">
                    {item.title}
                  </span>
                </div>
              );
            }}
          </NavLink>
        </li>
      );
    }

    if (item.type === "folder" || item.type === "sub") {
      return (
        <SidebarLinkGroup
          key={index}
          activecondition={
            pathname.includes(item.subTitle || item.title?.toLowerCase() || '') ||
            (item.options && item.options.some(opt => {
              const optPath = opt.path.split('?')[0];
              return pathname === optPath || pathname.includes(optPath);
            })) ||
            (item.children && item.children.some(child => {
              const childPath = child.path.split('?')[0];
              return pathname === childPath || pathname.includes(childPath);
            }))
          }
          pathname={pathname}
        >
          {(handleClick, open) => {
            return (
              <React.Fragment>
                <a
                  href="#0"
                  className={`block text-gray-800 dark:text-gray-100 truncate transition duration-150 pl-3 pr-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700/50 ${pathname.includes(item.subTitle || item.title?.toLowerCase() || '')
                    ? ""
                    : ""
                    }`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleClick();
                    setSidebarExpanded(true);
                  }}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div
                        className={`shrink-0 ${(pathname.includes(item.subTitle || item.title?.toLowerCase() || '') ||
                            (item.options && item.options.some(opt => {
                              const optPath = opt.path.split('?')[0];
                              return pathname === optPath || pathname.includes(optPath);
                            })) ||
                            (item.children && item.children.some(child => {
                              const childPath = child.path.split('?')[0];
                              return pathname === childPath || pathname.includes(childPath);
                            })))
                            ? "text-violet-500"
                            : "text-gray-400 dark:text-gray-500"
                          }`}
                      >
                        {getIcon(item.icon)}
                      </div>
                      <span className={`text-sm font-medium ml-4 lg:opacity-0 lg:sidebar-expanded:opacity-100 2xl:opacity-100 duration-200 ${(pathname.includes(item.subTitle || item.title?.toLowerCase() || '') ||
                          (item.options && item.options.some(opt => {
                            const optPath = opt.path.split('?')[0];
                            return pathname === optPath || pathname.includes(optPath);
                          })) ||
                          (item.children && item.children.some(child => {
                            const childPath = child.path.split('?')[0];
                            return pathname === childPath || pathname.includes(childPath);
                          })))
                          ? "text-violet-500"
                          : ""
                        }`}>
                        {item.title}
                      </span>
                    </div>
                    {/* Icon */}
                    <div className="flex shrink-0 ml-2">
                      <svg className={`w-3 h-3 shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500 ${open && "rotate-180"}`} viewBox="0 0 12 12">
                        <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
                      </svg>
                    </div>
                  </div>
                </a>
                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${(open && (sidebarExpanded || sidebarOpen)) ? 'max-h-[520px] opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
                  <ul className={`pl-7`}>
                    {item.options && item.options.map((subItem, subIndex) => renderMenuItem(subItem, subIndex, level + 1))}
                    {item.children && item.children.map((subItem, subIndex) => renderMenuItem(subItem, subIndex, level + 1))}
                  </ul>
                </div>
              </React.Fragment>
            );
          }}
        </SidebarLinkGroup>
      );
    }
    return null;
  };

  return (
    <div className="min-w-fit">
      {/* Sidebar backdrop (mobile only) */}
      <div
        className={`fixed inset-0 bg-gray-900/30 z-40 lg:hidden lg:z-auto transition-opacity duration-200 ${sidebarOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
        aria-hidden="true"
      ></div>

      {/* Sidebar */}
      <div
        id="sidebar"
        ref={sidebar}
        className={`flex lg:flex! flex-col absolute z-40 left-0 top-0 lg:static lg:left-auto lg:top-auto lg:translate-x-0 h-[100dvh] overflow-y-scroll lg:overflow-y-auto no-scrollbar w-64 lg:w-20 lg:sidebar-expanded:!w-64 shrink-0 bg-white dark:bg-gray-800 p-4 transition-all duration-200 ease-in-out ${sidebarOpen ? "translate-x-0" : "-translate-x-64"
          } ${variant === "v2"
            ? "border-r border-gray-200 dark:border-gray-700/60"
            : "rounded-r-2xl shadow-xs"
          }`}
        onMouseEnter={() => setSidebarExpanded(true)}
        onMouseLeave={() => setSidebarExpanded(false)}
      >
        {/* Sidebar header */}
        <div className="flex justify-between mb-10 pr-3 sm:px-2">
          {/* Close button */}
          <button
            ref={trigger}
            className="lg:hidden text-gray-500 hover:text-gray-400"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-controls="sidebar"
            aria-expanded={sidebarOpen}
          >
            <span className="sr-only">Close sidebar</span>
            <svg
              className="w-6 h-6 fill-current"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M10.7 18.7l1.4-1.4L7.8 13H20v-2H7.8l4.3-4.3-1.4-1.4L4 12z" />
            </svg>
          </button>
          {/* Logo */}
          <NavLink end to="/" onClick={() => setSidebarOpen(false)} className="block">
            <svg
              className="fill-violet-500"
              xmlns="http://www.w3.org/2000/svg"
              width={32}
              height={32}
            >
              <path d="M31.956 14.8C31.372 6.92 25.08.628 17.2.044V5.76a9.04 9.04 0 0 0 9.04 9.04h5.716ZM14.8 26.24v5.716C6.92 31.372.63 25.08.044 17.2H5.76a9.04 9.04 0 0 1 9.04 9.04Zm11.44-9.04h5.716c-.584 7.88-6.876 14.172-14.756 14.756V26.24a9.04 9.04 0 0 1 9.04-9.04ZM.044 14.8C.63 6.92 6.92.628 14.8.044V5.76a9.04 9.04 0 0 1-9.04 9.04H.044Z" />
            </svg>
          </NavLink>
        </div>

        {/* Links */}
        <div className="space-y-8">
          {MENUITEMS.map((section, idx) => (
            <div key={idx}>
              <h3 className="text-xs uppercase text-gray-400 dark:text-gray-500 font-semibold pl-3">
                <span
                  className="hidden lg:block lg:sidebar-expanded:hidden 2xl:hidden text-center w-6"
                  aria-hidden="true"
                >
                  •••
                </span>
                <span className="lg:hidden lg:sidebar-expanded:block 2xl:block">
                  {section.menutitle}
                </span>
              </h3>
              <ul className="mt-3">
                {section.Items.map((item, itemIdx) =>
                  renderMenuItem(item, itemIdx, 0)
                )}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
