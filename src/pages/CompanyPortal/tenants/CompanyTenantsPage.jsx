import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../../services/axiosInstance';
import CompanyLayout from '../layout/CompanyLayout';
import { Users, Search, Mail, Phone, Hash, ChevronLeft, ChevronRight, UserCircle2 } from 'lucide-react';

const PremiumTenantSkeleton = () => (
    <div className="relative overflow-hidden rounded-3xl bg-white/60 dark:bg-gray-800/60 backdrop-blur-xl border border-white/40 dark:border-gray-700/50 p-6 shadow-lg animate-pulse">
        <div className="flex items-center gap-5 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gray-200 dark:bg-gray-700"></div>
            <div className="flex-1 space-y-3">
                <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded-lg w-3/4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-lg w-1/2"></div>
            </div>
        </div>
        <div className="space-y-4 pt-5 border-t border-gray-100 dark:border-gray-700/50">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg w-full"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded-lg w-5/6"></div>
            <div className="flex gap-3 pt-2">
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full w-24"></div>
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full w-20"></div>
            </div>
        </div>
    </div>
);

function CompanyTenantsPage() {
    const navigate = useNavigate();
    const [tenants, setTenants] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const limit = 12;

    useEffect(() => {
        const token = localStorage.getItem('company_token');
        if (!token) { navigate('/company/login'); return; }

        const fetchTenants = async () => {
            setLoading(true);
            try {
                const user = JSON.parse(localStorage.getItem('company_user') || '{}');
                const companyId = user._id || user.id;
                if (!companyId) { setLoading(false); return; }
                const res = await axiosInstance.get('/tenant', {
                    params: { company_id: companyId, page, limit, ...(search && { search }) },
                });
                const data = res.data?.data ?? res.data;
                const items = Array.isArray(data) ? data : (data?.tenants || data?.items || data?.data || []);
                setTenants(items);
                setTotal(data?.total || items.length);
            } catch (e) {
                setError(e?.response?.data?.message || 'Failed to load tenants.');
            } finally {
                setLoading(false);
            }
        };

        const t = setTimeout(fetchTenants, 300);
        return () => clearTimeout(t);
    }, [navigate, page, search]);

    const totalPages = Math.ceil(total / limit);

    return (
        <CompanyLayout>
            <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900/20 p-4 sm:p-6 lg:p-10">
                <div className="max-w-7xl mx-auto space-y-8">

                    {/* Hero Header */}
                    <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700 p-6 sm:p-10 z-10">
                        {/* Decorative background gradients */}
                        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-emerald-400/10 dark:bg-emerald-500/10 blur-3xl pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-teal-400/10 dark:bg-teal-500/10 blur-3xl pointer-events-none"></div>

                        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                            <div className="flex items-center gap-4 sm:gap-5">
                                <div className="flex h-12 w-12 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/30 text-white transform transition-transform hover:scale-105 duration-300">
                                    <Users className="w-6 h-6 sm:w-8 sm:h-8" strokeWidth={1.5} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h1 className="text-2xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 tracking-tight truncate">
                                        Company Tenants
                                    </h1>
                                    <p className="text-xs sm:text-base font-medium text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-1.5 sm:gap-2 flex-wrap">
                                        Managing <span className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold">{total}</span> members
                                    </p>
                                </div>
                            </div>

                            <div className="relative w-full lg:w-96 group">
                                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                                    <Search className="h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search by name, email, or ID..."
                                    value={search}
                                    onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                                    className="block w-full rounded-2xl border-0 py-4 pl-12 pr-4 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-900/50 shadow-inner ring-1 ring-inset ring-gray-200 dark:ring-gray-700 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-emerald-500 sm:text-sm sm:leading-6 transition-all duration-300 hover:bg-white dark:hover:bg-gray-800"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    {error ? (
                        <div className="rounded-2xl bg-red-50 dark:bg-red-500/10 p-6 border border-red-200 dark:border-red-500/20 flex items-center gap-4 text-red-700 dark:text-red-400">
                            <div className="p-3 bg-red-100 dark:bg-red-500/20 rounded-xl">
                                <UserCircle2 size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold">Error Loading Tenants</h3>
                                <p className="text-sm opacity-90 mt-1">{error}</p>
                            </div>
                        </div>
                    ) : loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {[...Array(6)].map((_, i) => <PremiumTenantSkeleton key={i} />)}
                        </div>
                    ) : tenants.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-gray-300 dark:border-gray-700 bg-white/50 dark:bg-gray-800/30 backdrop-blur-sm p-16 text-center">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800 mb-6 shadow-inner">
                                <Users size={36} className="text-gray-400" />
                            </div>
                            <h3 className="mt-2 text-xl font-bold text-gray-900 dark:text-white">No tenants found</h3>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 max-w-md mx-auto">
                                {search ? "We couldn't find any tenants matching your current search criteria. Try adjusting your filters." : "Your company currently has no registered tenants. They will appear here once added to the system."}
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {tenants.map(t => {
                                const isAllocated = t.allocation_status;
                                return (
                                    <div key={t._id || t.id} className="group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white dark:bg-gray-800 p-4 sm:p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-2xl hover:shadow-emerald-500/10 hover:-translate-y-1 transition-all duration-300">
                                        {/* Background hover effect */}
                                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>

                                        <div className="relative z-10">
                                            <div className="flex items-start justify-between mb-4 sm:mb-5">
                                                <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                                                    <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-white font-black text-lg sm:text-xl shadow-lg shadow-emerald-500/30 ring-4 ring-white dark:ring-gray-800 transform group-hover:scale-110 transition-transform duration-300">
                                                        {(t.name || t.full_name || '?')[0].toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                                                            {t.name || t.full_name || 'Unknown User'}
                                                        </h3>
                                                        {t.tenant_id && (
                                                            <div className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5 truncate">
                                                                <Hash size={12} className="text-emerald-500 shrink-0" />
                                                                <span className="truncate">{t.tenant_id}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-700/50">
                                                <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                    <div className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-500 dark:text-gray-400">
                                                        <Mail size={16} />
                                                    </div>
                                                    <span className="truncate font-medium">{t.email || 'No email provided'}</span>
                                                </div>
                                                {t.phone && (
                                                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                        <div className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-500 dark:text-gray-400">
                                                            <Phone size={16} />
                                                        </div>
                                                        <span className="font-medium">{t.phone}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="mt-6 flex flex-wrap items-center gap-2">
                                                <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${isAllocated
                                                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30'
                                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600'
                                                    }`}>
                                                    <span className={`relative flex h-2 w-2`}>
                                                        {isAllocated && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>}
                                                        <span className={`relative inline-flex rounded-full h-2 w-2 ${isAllocated ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                                                    </span>
                                                    {isAllocated ? 'Allocated Room' : 'Not Allocated'}
                                                </span>

                                                {t.type && (
                                                    <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
                                                        {t.type}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between p-4 sm:p-6 gap-4 bg-white dark:bg-gray-800 rounded-2xl sm:rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm">
                            <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Page <span className="text-gray-900 dark:text-white font-bold">{page}</span> of {totalPages}
                            </span>
                            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    className="flex items-center justify-center p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all active:scale-95"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    className="flex items-center justify-center p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 hover:text-emerald-600 dark:hover:text-emerald-400 transition-all active:scale-95"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </CompanyLayout>
    );
}

export default CompanyTenantsPage;
