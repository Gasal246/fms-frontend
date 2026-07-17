import { ArrowRight, Building2, ChefHat, CircleCheck, Clock3, Layers3, Server, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getDashboardMetrics } from '../../features/catering/cateringData';

const card = 'rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-700/60 dark:bg-gray-800';

function APMStat({ label, value, icon, tone }) {
  const StatIcon = icon;
  return <div className={`${card} p-4`}><div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}><StatIcon size={18} /></div><p className="text-2xl font-black text-gray-900 dark:text-white">{value}</p><p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p></div>;
}

export default function APMDashboard() {
  const catering = useSelector((state) => state.catering);
  const metrics = getDashboardMetrics(catering);
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6 dark:bg-gray-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px]">
        <div className="relative overflow-hidden rounded-3xl bg-gray-950 px-6 py-8 text-white shadow-2xl sm:px-9 sm:py-10">
          <div className="absolute -right-16 -top-24 h-72 w-72 rounded-full bg-violet-500/30 blur-3xl" />
          <div className="absolute bottom-0 right-1/4 h-32 w-32 rounded-full bg-emerald-400/20 blur-2xl" />
          <div className="relative max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-violet-200"><Sparkles size={13} /> Client Admin Workspace</div>
            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">APM — Asset Property Management</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-300 sm:text-base">Operate facility services across workforce accommodation camps and company work sites from one connected workspace.</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Active services', value: 1, icon: Layers3, tone: 'text-violet-500 bg-violet-50 dark:bg-violet-500/10' },
            { label: 'Camps covered', value: metrics.activeCamps, icon: Building2, tone: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10' },
            { label: 'Operational kitchens', value: metrics.activeKitchens, icon: ChefHat, tone: 'text-amber-500 bg-amber-50 dark:bg-amber-500/10' },
            { label: 'Sync health', value: metrics.syncHealth, icon: Server, tone: 'text-sky-500 bg-sky-50 dark:bg-sky-500/10' },
          ].map((item) => <APMStat key={item.label} {...item} />)}
        </div>

        <div className="mt-8 flex items-end justify-between gap-4">
          <div><p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-500">Services</p><h2 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">Facility operations</h2><p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Select a service to open its operational workspace.</p></div>
          <span className="hidden text-xs font-semibold text-gray-400 sm:block">1 service enabled</span>
        </div>

        <div className="mt-4 grid gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <Link to="/client/apm/catering" className={`${card} group relative overflow-hidden p-6 transition-all hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-xl dark:hover:border-emerald-500/40 sm:p-7`}>
            <div className="absolute right-0 top-0 h-36 w-36 rounded-bl-full bg-emerald-50 dark:bg-emerald-500/5" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4"><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/20"><ChefHat size={27} /></div><div><div className="flex flex-wrap items-center gap-2"><h3 className="text-xl font-bold text-gray-900 dark:text-white">Catering Management</h3><span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><CircleCheck size={11} /> Active</span></div><p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500 dark:text-gray-400">Plan demand, manage kitchens and service points, allocate tenant meals, monitor dispatches, wastage, preorders, and offline synchronization.</p><div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-gray-500 dark:text-gray-400"><span>{metrics.expectedMeals.toLocaleString()} expected meals</span><span>{metrics.activeCounters} active counters</span><span>{metrics.pendingKitchenOrders} open orders</span></div></div></div>
              <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-gray-900 px-4 py-2.5 text-sm font-bold text-white transition group-hover:bg-emerald-600 dark:bg-white dark:text-gray-900 dark:group-hover:bg-emerald-400">Open service <ArrowRight size={16} /></span>
            </div>
          </Link>
          <div className={`${card} flex min-h-44 flex-col items-center justify-center border-dashed p-6 text-center`}><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 dark:bg-gray-700"><Clock3 size={20} /></div><h3 className="mt-3 font-bold text-gray-800 dark:text-gray-100">More services coming soon</h3><p className="mt-1 max-w-xs text-xs leading-5 text-gray-400">New APM services will appear here when enabled for your organization.</p></div>
        </div>
      </div>
    </div>
  );
}
