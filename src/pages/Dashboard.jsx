import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboardSummary } from '../features/dashboard/dashboardThunk';
import { clearDashboardError } from '../features/dashboard/dashboardSlice';
import Toast from '../components/Toast';
import {
  Users, Bed, BedDouble, Building2, TrendingUp, TrendingDown,
  Activity, ArrowRight, CheckCircle, XCircle, Settings
} from 'lucide-react';
import DashboardCard04 from '../partials/dashboard/DashboardCard04';
import DashboardCard06 from '../partials/dashboard/DashboardCard06';

const FILTER_TABS = ['All', 'Occupied', 'Vacant', 'Maintenance', 'Pending'];

const EVENT_MAP = {
  TENANT_REGISTERED: { color: 'bg-violet-500', icon: '✓', navPath: '/client/tenants' },
  CHECK_IN: { color: 'bg-emerald-500', icon: '→', navPath: '/client/attendance' },
  CHECK_OUT: { color: 'bg-sky-500', icon: '←', navPath: '/client/attendance' },
  MAINTENANCE_REQUEST: { color: 'bg-red-500', icon: '!', navPath: null },
  PAYMENT_RECEIVED: { color: 'bg-emerald-500', icon: '$', navPath: null },
  CONTRACT_RENEWED: { color: 'bg-amber-500', icon: '↩', navPath: null },
};
const getEventTheme = (type) => EVENT_MAP[type] || { color: 'bg-gray-500', icon: '•', navPath: null };

function StatBadge({ value, label, trend, trendVal }) {
  const up = trend === 'up';
  return (
    <div className="db-glass-card flex-1 min-w-0 p-4 md:p-5">
      <p className="text-gray-400 dark:text-gray-400 text-xs font-medium uppercase tracking-widest sm:tracking-widest mb-1 truncate">{label}</p>
      <p className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white leading-none tracking-tight truncate">{value}</p>
      {trendVal && (
        <div className={`flex items-center gap-1 mt-2 text-xs font-bold ${up ? 'text-emerald-500' : 'text-red-400'} truncate`}>
          {up ? <TrendingUp size={12} className="flex-shrink-0" /> : <TrendingDown size={12} className="flex-shrink-0" />}
          <span className="truncate">{trendVal}</span>
        </div>
      )}
    </div>
  );
}

function MiniMetricCard({ title, value, icon: Icon, iconBg, iconColor, link, sub, trend, trendVal }) {
  const navigate = useNavigate();
  const up = trend === 'up';
  return (
    <div
      onClick={() => link && navigate(link)}
      className={`db-glass-card p-3 sm:p-4 md:p-5 flex flex-col gap-2 sm:gap-3 group ${link ? 'cursor-pointer hover:-translate-y-0.5 transition-transform duration-200' : ''}`}
    >
      <div className="flex items-center justify-between">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${iconBg || 'bg-violet-500/20'}`}>
          <Icon size={18} className={iconColor || 'text-white'} />
        </div>
        {link && <ArrowRight size={14} className="text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:block" />}
      </div>
      <div>
        <p className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-widest sm:tracking-widest font-semibold mb-0.5 truncate">{title}</p>
        <p className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white leading-none">{value}</p>
        {sub && <p className="text-[10px] sm:text-xs text-gray-400 mt-1 truncate">{sub}</p>}
      </div>
      {trendVal && (
        <div className={`flex items-center gap-1 text-[10px] sm:text-xs font-bold ${up ? 'text-emerald-500' : 'text-red-400'} truncate`}>
          {up ? <TrendingUp size={11} className="flex-shrink-0" /> : <TrendingDown size={11} className="flex-shrink-0" />}
          <span className="truncate">{trendVal}</span>
        </div>
      )}
    </div>
  );
}

function Dashboard() {
  const [activeFilter, setActiveFilter] = useState('All');
  const [toastOpen, setToastOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { summary, loading, error } = useSelector((state) => state.dashboard);
  const { role, userId } = useSelector((state) => state.auth);

  useEffect(() => {
    const params = {};
    if (role?.role_slug === 'ROLE_COMPANY' && userId) {
      params.company_id = userId;
    }
    dispatch(fetchDashboardSummary(params));
  }, [dispatch, role, userId]);

  // Show error toast whenever the error state is set
  useEffect(() => {
    if (error) {
      setToastOpen(true);
    }
  }, [error]);

  const handleCloseToast = () => {
    setToastOpen(false);
    dispatch(clearDashboardError());
  };

  const heroStats = summary?.heroStats || {};
  const miniCards = summary?.miniCards || {};
  const occupancyDonut = summary?.occupancyDonut || { rate: 0, breakdown: [] };
  const liveActivity = summary?.liveActivity || [];
  const sitePerformance = summary?.sitePerformance || [];

  return (
    <div className="min-h-screen w-full bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      {/* ── Error Toast ── */}
      <Toast
        type="error"
        open={toastOpen}
        setOpen={handleCloseToast}
        className="fixed bottom-4 right-4 z-50"
      >
        {error}
      </Toast>
      <div className="max-w-[1920px] mx-auto p-4 sm:p-6 md:p-8">

        {/* ── Top Bar ── */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Dashboard</h1>
            <p className="text-sm text-gray-400 mt-0.5">Facility Management Overview</p>
          </div>

        </div>

        {/* ── Hero Stats Row ── */}
        <div className="db-glass-card p-4 md:p-6 mb-5 min-w-0">
          <div className="flex flex-col md:flex-row md:items-center">

            {/* Hero Label */}
            <div className="md:w-52 flex-shrink-0 md:border-r border-gray-200/40 dark:border-white/10 md:pr-6">
              <p className="text-2xl font-bold text-gray-800 dark:text-white leading-snug">
                Property<br />
                <span className="text-violet-500 font-semibold">
                  Portfolio
                </span>
              </p>
              <p className="text-xs text-gray-400 mt-2 leading-relaxed">
                Live data · Updated just now
              </p>
            </div>

            {/* Stats */}
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-0 md:pl-6">

              <div className="sm:pr-6 sm:border-r border-gray-200/40 dark:border-white/10">
                {loading ? <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-20 w-32 rounded"></div> : (
                  <StatBadge
                    value={heroStats?.tenantsRegistered?.value?.toLocaleString() || '-'}
                    label="Tenants Registered"
                    trend={heroStats?.tenantsRegistered?.trendDirection}
                    trendVal={`${heroStats?.tenantsRegistered?.trendDirection === 'up' ? '+' : '-'}${heroStats?.tenantsRegistered?.trend || 0}% ${heroStats?.tenantsRegistered?.trendLabel || ''}`}
                  />
                )}
              </div>

              <div className="sm:px-6 sm:border-r border-gray-200/40 dark:border-white/10">
                {loading ? <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-20 w-32 rounded"></div> : (
                  <StatBadge
                    value={heroStats?.roomsOccupied?.value?.toLocaleString() || '-'}
                    label="Rooms Occupied"
                    trend={heroStats?.roomsOccupied?.trendDirection}
                    trendVal={`${heroStats?.roomsOccupied?.trendDirection === 'up' ? '+' : '-'}${heroStats?.roomsOccupied?.trend || 0}% ${heroStats?.roomsOccupied?.trendLabel || ''}`}
                  />
                )}
              </div>

              <div className="sm:pl-6">
                {loading ? <div className="animate-pulse bg-gray-200 dark:bg-gray-700 h-20 w-32 rounded"></div> : (
                  <StatBadge
                    value={`${heroStats?.occupancyRate?.value || 0}%`}
                    label="Occupancy Rate"
                    trend={heroStats?.occupancyRate?.trendDirection}
                    trendVal={`${heroStats?.occupancyRate?.trendDirection === 'up' ? '+' : '-'}${heroStats?.occupancyRate?.trend || 0}% ${heroStats?.occupancyRate?.trendLabel || ''}`}
                  />
                )}
              </div>

            </div>
          </div>
        </div>


        {/* ── Main Dashboard Grid ── */}
        <div className="db-grid min-w-0">

          {/* ── Mini Metric Cards (2×2 top-left area) ── */}
          <div className="db-col-2 db-row-2 grid grid-cols-2 gap-2 sm:gap-3 min-w-0">
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="db-glass-card animate-pulse bg-gray-200 dark:bg-gray-800 p-4 md:p-5 h-32 flex flex-col justify-between">
                  <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-xl"></div>
                  <div className="w-16 h-6 bg-gray-300 dark:bg-gray-700 rounded mt-2"></div>
                </div>
              ))
            ) : (
              <>
                <MiniMetricCard
                  title="Rooms Available"
                  value={miniCards?.roomsVacant?.value ?? '-'}
                  icon={Bed}
                  iconBg="bg-emerald-50 dark:bg-emerald-500/10"
                  iconColor="text-emerald-600 dark:text-emerald-400"
                  link="/client/rooms"
                  sub="Across all sites"
                  trend={miniCards?.roomsVacant?.trendDirection}
                  trendVal={miniCards?.roomsVacant?.trendLabel}
                />
                <MiniMetricCard
                  title="Total Capacity"
                  value={miniCards?.totalCapacity?.value ?? '-'}
                  icon={Building2}
                  iconBg="bg-emerald-50 dark:bg-emerald-500/10"
                  iconColor="text-emerald-600 dark:text-emerald-400"
                  link="/client/buildings"
                  sub="Max room capacity"
                />
                <MiniMetricCard
                  title="New Tenants"
                  value={miniCards?.newTenants?.value ?? '-'}
                  icon={Users}
                  iconBg="bg-violet-50 dark:bg-violet-500/10"
                  iconColor="text-violet-600 dark:text-violet-400"
                  link="/client/tenants"
                  sub="This month"
                  trend={miniCards?.newTenants?.trendDirection}
                  trendVal={miniCards?.newTenants?.trendLabel || `+${miniCards?.newTenants?.trend || 0}`}
                />
                <MiniMetricCard
                  title="Check-outs"
                  value={miniCards?.checkOuts?.value ?? '-'}
                  icon={BedDouble}
                  iconBg="bg-sky-50 dark:bg-sky-500/10"
                  iconColor="text-sky-600 dark:text-sky-400"
                  link="/client/attendance"
                  sub={miniCards?.checkOuts?.subLabel || "Pending handover"}
                />
              </>
            )}
          </div>

          {/* ── Occupancy Donut (1 col, 2 rows) ── */}
          <div className="db-col-1 db-row-2 db-glass-card p-4 md:p-5 flex flex-col min-w-0">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">Occupancy</h3>
                <p className="text-xs text-gray-400">Current status</p>
              </div>
              <Link to="/client/rooms" className="text-xs font-bold text-violet-500 hover:text-violet-400 flex items-center gap-0.5">
                View <ArrowRight size={11} />
              </Link>
            </div>
            <div className="flex-1 relative flex flex-col items-center justify-center min-h-0">
              {/* Chart container – responsive class for vertical scale */}
              <div className="w-full relative chart-container-responsive overflow-hidden">
                {loading ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full border-8 border-gray-100 dark:border-gray-800"></div>
                  </div>
                ) : (
                  <DashboardCard06 data={occupancyDonut?.breakdown} />
                )}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[65%] flex flex-col items-center pointer-events-none">
                  <span className="text-[10px] text-gray-400 uppercase font-bold">Rate</span>
                  <span className="text-2xl font-black text-gray-900 dark:text-white">{loading ? '-' : `${occupancyDonut?.rate || 0}%`}</span>
                </div>
              </div>
              {/* Legend */}
              <div className="mt-3 space-y-2 w-full">
                {loading ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-4 bg-gray-200 dark:bg-gray-800 rounded animate-pulse"></div>
                  ))
                ) : (
                  (occupancyDonut?.breakdown || []).map(l => {
                    const colorMap = {
                      'Available': 'bg-emerald-500',
                      'Occupied': 'bg-amber-500',
                      'Deactive': 'bg-gray-400',
                    };
                    return (
                      <div key={l.status} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                          <span className={`w-2 h-2 rounded-full flex-shrink-0 ${colorMap[l.status] || 'bg-gray-500'}`}></span>{l.status}
                        </span>
                        <span className="font-bold text-gray-900 dark:text-gray-100">{l.count}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* ── Activity Feed (1 col, 2 rows) ── */}
          <div className="db-col-1 db-row-2 db-glass-card p-4 md:p-5 flex flex-col min-w-0">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">Live Activity</h3>
                <p className="text-xs text-gray-400">Recent events</p>
              </div>
              <div className="flex items-center gap-1 text-xs font-bold text-emerald-500">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                </span>
                Live
              </div>
            </div>
            <div className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-10 bg-gray-200 dark:bg-gray-800 rounded-xl mb-2 animate-pulse w-full"></div>
                ))
              ) : liveActivity.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-8 text-center">
                  <Activity size={28} className="text-gray-300 dark:text-gray-600 mb-2" />
                  <p className="text-xs font-semibold text-gray-400">No recent activity</p>
                  <p className="text-xs text-gray-300 dark:text-gray-600 mt-0.5">Events will appear here as they happen</p>
                </div>
              ) : (
                liveActivity.map((item, i) => {
                  const theme = getEventTheme(item.type);
                  return (
                    <div
                      key={item.id || i}
                      onClick={() => theme.navPath && navigate(theme.navPath)}
                      className={`flex items-start gap-3 group p-2 rounded-xl hover:bg-gray-100/50 dark:hover:bg-white/5 transition-colors ${theme.navPath ? 'cursor-pointer' : ''}`}
                    >
                      <div className={`w-7 h-7 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-black text-white ${theme.color}`}>
                        {theme.icon}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-gray-800 dark:text-gray-200 group-hover:text-violet-500 transition-colors leading-tight">{item.title || item.action}</p>
                        <p className="text-xs text-gray-400 truncate">{item.subtitle || item.sub}</p>
                      </div>
                      <span className="ml-auto text-xs text-gray-400 flex-shrink-0">
                        {item.timestamp ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* ── Site Performance Table (Full width on big screens) ── */}
          <div className="db-col-full db-row-2 db-glass-card p-4 md:p-6 flex flex-col min-w-0">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-gray-800 dark:text-gray-100">Site Performance</h3>
                <p className="text-xs text-gray-400">Breakdown by location</p>
              </div>
              <Link to="/client/sites" className="text-xs font-bold bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 px-3 py-1 rounded-full hover:bg-violet-200 dark:hover:bg-violet-500/30 transition-colors">
                View All
              </Link>
            </div>
            <div className="flex-1 overflow-x-auto no-scrollbar min-w-0">
              <table className="w-full text-xs min-w-[360px]">
                <thead>
                  <tr className="text-gray-400 uppercase tracking-widest text-[10px]">
                    <th className="text-left pb-3 font-semibold">Site</th>
                    <th className="text-center pb-3 font-semibold">Occupied</th>
                    <th className="text-center pb-3 font-semibold">Vacant</th>
                    <th className="text-center pb-3 font-semibold">Revenue</th>
                    <th className="text-right pb-3 font-semibold">Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100/60 dark:divide-white/5">
                  {loading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={5} className="py-3 px-2">
                          <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded animate-pulse w-full"></div>
                        </td>
                      </tr>
                    ))
                  ) : sitePerformance.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center">
                        <p className="text-xs font-semibold text-gray-400">No site data available</p>
                        <p className="text-xs text-gray-300 dark:text-gray-600 mt-0.5">Site performance will appear once sites are configured</p>
                      </td>
                    </tr>
                  ) : (
                    sitePerformance.map((s, i) => (
                      <tr key={s.siteId || i} className="group hover:bg-gray-50/80 dark:hover:bg-white/5 transition-colors">
                        <td className="py-3 pr-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-violet-100 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center font-black text-[10px] flex-shrink-0">
                              {(s.siteName || s.name || '?').split(' ').map(n => n[0]).join('')}
                            </div>
                            <span className="font-semibold text-gray-800 dark:text-gray-200 truncate">{s.siteName || s.name}</span>
                          </div>
                        </td>
                        <td className="py-3 text-center font-bold text-gray-900 dark:text-gray-100">{s.occupied}</td>
                        <td className="py-3 text-center text-red-500 font-medium">{(s.totalCapacity || s.total) - s.occupied}</td>
                        <td className="py-3 text-center text-emerald-600 dark:text-emerald-400 font-bold">
                          {s.revenue != null ? `AED ${s.revenue.toLocaleString()}` : <span className="text-gray-400 font-normal text-[10px] tracking-widest">N/A</span>}
                        </td>
                        <td className="py-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-16 h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden hidden sm:block flex-shrink-0">
                              <div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500" style={{ width: `${s.efficiency}%` }}></div>
                            </div>
                            <span className="font-black text-gray-900 dark:text-gray-100 text-xs">{s.efficiency}%</span>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
        {/* end db-grid */}

      </div>
    </div>
  );
}

export default Dashboard;
