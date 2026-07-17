import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../../services/axiosInstance';
import CompanyLayout from '../layout/CompanyLayout';
import { BedDouble, Users, Building2, TrendingUp, Loader2 } from 'lucide-react';

function StatCard({ icon: Icon, label, value, color, loading }) {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                <Icon size={20} className="text-white" />
            </div>
            <div>
                <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    {loading ? <Loader2 size={18} className="animate-spin text-gray-400" /> : value}
                </div>
                <div className="text-sm text-gray-400 font-medium mt-0.5">{label}</div>
            </div>
        </div>
    );
}

function CompanyDashboard() {
    const navigate = useNavigate();
    const [companyUser, setCompanyUser] = useState(null);
    const [stats, setStats] = useState({ rooms: 0, tenants: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check authentication
        const token = localStorage.getItem('company_token');
        if (!token) { navigate('/company/login'); return; }

        try {
            const stored = localStorage.getItem('company_user');
            if (stored) setCompanyUser(JSON.parse(stored));
        } catch (e) { /* ignore */ }

        // Fetch stats
        const fetchStats = async () => {
            try {
                const user = JSON.parse(localStorage.getItem('company_user') || '{}');
                const companyId = user._id || user.id;
                if (!companyId) { setLoading(false); return; }

                const [roomsRes, tenantsRes] = await Promise.allSettled([
                    axiosInstance.get('/rooms', { params: { company_id: companyId } }),
                    axiosInstance.get('/tenant', { params: { company_id: companyId, limit: 1 } }),
                ]);

                const roomsData = roomsRes.status === 'fulfilled' ? (roomsRes.value.data?.data || roomsRes.value.data) : null;
                const tenantsData = tenantsRes.status === 'fulfilled' ? (tenantsRes.value.data?.data || tenantsRes.value.data) : null;

                setStats({
                    rooms: Array.isArray(roomsData) ? roomsData.length : (roomsData?.total || 0),
                    tenants: tenantsData?.total || (Array.isArray(tenantsData) ? tenantsData.length : 0),
                });
            } catch (e) {
                console.error('Failed to fetch company stats', e);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [navigate]);

    const displayName = companyUser?.company_name || companyUser?.name || 'Your Company';

    return (
        <CompanyLayout>
            <div className="p-6 md:p-8 max-w-5xl mx-auto">
                {/* Welcome Header */}
                <div className="mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">
                        Welcome back 👋
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        <span className="font-semibold text-violet-500">{displayName}</span> — here's a summary of your portal
                    </p>
                </div>

                {/* Stat cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                    <StatCard icon={BedDouble} label="Assigned Rooms" value={stats.rooms} color="bg-gradient-to-br from-violet-500 to-indigo-600" loading={loading} />
                    <StatCard icon={Users} label="Company Tenants" value={stats.tenants} color="bg-gradient-to-br from-emerald-500 to-teal-600" loading={loading} />
                    <StatCard icon={TrendingUp} label="Active Since" value={companyUser?.createdAt ? new Date(companyUser.createdAt).getFullYear() : '—'} color="bg-gradient-to-br from-amber-500 to-orange-600" loading={loading} />
                </div>

                {/* Quick Links */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div
                        onClick={() => navigate('/company/rooms')}
                        className="cursor-pointer bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm hover:border-violet-300 dark:hover:border-violet-500/40 hover:shadow-md transition-all group"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center">
                                <BedDouble size={18} className="text-violet-500" />
                            </div>
                            <h3 className="font-semibold text-gray-800 dark:text-gray-100">My Rooms</h3>
                        </div>
                        <p className="text-sm text-gray-400">View all rooms assigned to your company.</p>
                        <div className="mt-3 text-xs font-semibold text-violet-500 group-hover:underline">View Rooms →</div>
                    </div>

                    <div
                        onClick={() => navigate('/company/tenants')}
                        className="cursor-pointer bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm hover:border-emerald-300 dark:hover:border-emerald-500/40 hover:shadow-md transition-all group"
                    >
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                                <Users size={18} className="text-emerald-500" />
                            </div>
                            <h3 className="font-semibold text-gray-800 dark:text-gray-100">My Tenants</h3>
                        </div>
                        <p className="text-sm text-gray-400">Browse and manage tenants linked to your company.</p>
                        <div className="mt-3 text-xs font-semibold text-emerald-500 group-hover:underline">View Tenants →</div>
                    </div>
                </div>

                {/* Company Info Card */}
                {companyUser && (
                    <div className="mt-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
                        <div className="flex items-center gap-3 mb-4">
                            <Building2 size={16} className="text-violet-500" />
                            <h3 className="font-semibold text-gray-800 dark:text-gray-100 text-sm">Company Details</h3>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                            {[
                                { label: 'Company Name', value: companyUser.company_name },
                                { label: 'Alias', value: companyUser.alias },
                                { label: 'Company Code', value: companyUser.company_code },
                                { label: 'Contact Person', value: companyUser.contact_person },
                                { label: 'Phone', value: companyUser.phone },
                                { label: 'City', value: companyUser.city },
                            ].filter(f => f.value).map(f => (
                                <div key={f.label}>
                                    <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-0.5">{f.label}</div>
                                    <div className="text-sm font-medium text-gray-700 dark:text-gray-200">{f.value}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </CompanyLayout>
    );
}

export default CompanyDashboard;
