import { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Building2, LayoutDashboard, BedDouble, Users, LogOut, Menu, X, ChevronRight } from 'lucide-react';

const NAV_ITEMS = [
    { path: '/company/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/company/rooms', icon: BedDouble, label: 'My Rooms' },
    { path: '/company/tenants', icon: Users, label: 'My Tenants' },
];

function CompanyLayout({ children }) {
    const navigate = useNavigate();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [companyUser] = useState(() => {
        try { return JSON.parse(localStorage.getItem('company_user') || 'null'); }
        catch { return null; }
    });

    useEffect(() => {
        if (!localStorage.getItem('company_token')) {
            navigate('/company/login', { replace: true });
            return;
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('company_token');
        localStorage.removeItem('company_user');
        navigate('/company/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
            {/* Sidebar backdrop (mobile) */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-100 dark:border-gray-700 shadow-xl lg:static lg:shadow-none flex flex-col transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
                {/* Logo */}
                <div className="flex items-center gap-3 px-5 py-5 border-b border-gray-100 dark:border-gray-700">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-md shadow-violet-500/20">
                        <Building2 size={18} className="text-white" />
                    </div>
                    <div className="min-w-0">
                        <div className="font-bold text-gray-800 dark:text-gray-100 text-sm leading-tight truncate">
                            {companyUser?.company_name || companyUser?.name || 'Company Portal'}
                        </div>
                        <div className="text-[10px] text-violet-500 font-semibold uppercase tracking-wide">Company</div>
                    </div>
                    <button className="lg:hidden ml-auto text-gray-400" onClick={() => setSidebarOpen(false)}>
                        <X size={18} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                    {NAV_ITEMS.map(item => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            onClick={() => setSidebarOpen(false)}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive
                                    ? 'bg-violet-500/10 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400'
                                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'
                                }`
                            }
                        >
                            {({ isActive }) => (
                                <>
                                    <item.icon size={17} className={isActive ? 'text-violet-500' : 'text-gray-400 dark:text-gray-500'} />
                                    {item.label}
                                    {isActive && <ChevronRight size={14} className="ml-auto text-violet-400" />}
                                </>
                            )}
                        </NavLink>
                    ))}
                </nav>

                {/* User / Logout */}
                <div className="px-3 py-4 border-t border-gray-100 dark:border-gray-700">
                    {companyUser && (
                        <div className="px-3 py-2 mb-2">
                            <div className="text-xs font-semibold text-gray-700 dark:text-gray-200 truncate">
                                {companyUser.contact_person || companyUser.name || 'Company User'}
                            </div>
                            <div className="text-xs text-gray-400 truncate">{companyUser.email}</div>
                        </div>
                    )}
                    <button
                        id="company-logout-btn"
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                    >
                        <LogOut size={16} />
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main content */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Topbar (mobile hamburger) */}
                <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 sticky top-0 z-30">
                    <button onClick={() => setSidebarOpen(true)} className="text-gray-500 dark:text-gray-400">
                        <Menu size={20} />
                    </button>
                    <div className="flex items-center gap-2">
                        <Building2 size={16} className="text-violet-500" />
                        <span className="font-semibold text-sm text-gray-800 dark:text-gray-100">
                            {companyUser?.company_name || 'Company Portal'}
                        </span>
                    </div>
                </header>

                <main className="flex-1 overflow-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}

export default CompanyLayout;
