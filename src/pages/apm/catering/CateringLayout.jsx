import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { BarChart3, ChefHat, ChevronDown, ClipboardList, Gauge, Settings2, Users } from 'lucide-react';
import CateringBootstrap from '../../../features/catering/CateringBootstrap';

const groups = [
  { label: 'Overview', icon: Gauge, items: [{ label: 'Dashboard', path: '/client/apm/catering' }] },
  { label: 'Setup', icon: Settings2, items: [
    { label: 'Schedules & Categories', path: '/client/apm/catering/setup' }, { label: 'Kitchens', path: '/client/apm/catering/kitchens' }, { label: 'Kitchen Managers', path: '/client/apm/catering/kitchen-managers' }, { label: 'Dining Areas', path: '/client/apm/catering/dining-areas' }, { label: 'Counters', path: '/client/apm/catering/counters' }, { label: 'Machines', path: '/client/apm/catering/machines' }, { label: 'Counter Staff', path: '/client/apm/catering/counter-staffs' },
  ] },
  { label: 'Allocations', icon: Users, items: [{ label: 'Tenant Allocations', path: '/client/apm/catering/tenants' }, { label: 'Company Monitor', path: '/client/apm/catering/company-allocations' }] },
  { label: 'Operations', icon: ClipboardList, items: [{ label: 'Demand Planning', path: '/client/apm/catering/demand-planning' }, { label: 'Kitchen Orders', path: '/client/apm/catering/kitchen-orders' }, { label: 'Dispatches', path: '/client/apm/catering/dispatches' }, { label: 'Preorders', path: '/client/apm/catering/preorders' }, { label: 'Wastage', path: '/client/apm/catering/wastage' }, { label: 'Sync Monitor', path: '/client/apm/catering/sync-monitor' }] },
  { label: 'Insights', icon: BarChart3, items: [{ label: 'Reports', path: '/client/apm/catering/reports' }] },
];

export default function CateringLayout() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const dataMode = useSelector((state) => state.catering.dataMode);

  const activeLabel = groups.flatMap((g) => g.items).find((item) => item.path === location.pathname || (item.path.endsWith('/kitchens') && location.pathname.includes('/kitchens/')))?.label || 'Catering';

  return (
    <div className="apm-catering min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="border-b border-gray-200 bg-white/95 px-4 py-3 backdrop-blur dark:border-gray-700 dark:bg-gray-800/95 print:hidden sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 text-white"><ChefHat size={20} /></div><div><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-gray-400"><NavLink to="/client/apm" className="hover:text-violet-500">APM</NavLink><span>/</span><span>Catering</span></div><p className="text-sm font-bold text-gray-900 dark:text-white">{activeLabel}</p></div></div>
          <span className="hidden rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 sm:inline-flex">{dataMode || 'Live API'}</span>
        </div>
      </div>

      <div className="border-b border-gray-200 bg-white px-4 dark:border-gray-700 dark:bg-gray-800 print:hidden sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1800px] py-2 lg:hidden"><button onClick={() => setMobileOpen(!mobileOpen)} className="flex w-full items-center justify-between rounded-xl bg-gray-50 px-3 py-2 text-sm font-bold text-gray-700 dark:bg-gray-900 dark:text-gray-200"><span>{activeLabel}</span><ChevronDown size={16} className={mobileOpen ? 'rotate-180' : ''} /></button></div>
        <nav className={`mx-auto max-w-[1800px] ${mobileOpen ? 'block' : 'hidden'} lg:flex lg:items-center lg:gap-1`} aria-label="Catering sections">
          {groups.map((group) => <div key={group.label} className="group relative"><button aria-haspopup="true" className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold text-gray-600 hover:bg-gray-50 hover:text-violet-600 dark:text-gray-300 dark:hover:bg-gray-700 lg:w-auto"><group.icon size={14} />{group.label}<ChevronDown size={12} /></button><div className="pl-5 lg:invisible lg:absolute lg:left-0 lg:top-full lg:z-40 lg:min-w-56 lg:translate-y-1 lg:rounded-xl lg:border lg:border-gray-200 lg:bg-white lg:p-1.5 lg:pl-1.5 lg:opacity-0 lg:shadow-xl lg:transition lg:group-hover:visible lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-within:visible lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 dark:lg:border-gray-700 dark:lg:bg-gray-800">{group.items.map((item) => <NavLink key={item.path} end={item.path === '/client/apm/catering'} to={item.path} onClick={() => setMobileOpen(false)} className={({ isActive }) => `block rounded-lg px-3 py-2 text-xs font-semibold ${isActive || (item.path.endsWith('/kitchens') && location.pathname.includes('/kitchens/')) ? 'bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-300' : 'text-gray-600 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-700'}`}>{item.label}</NavLink>)}</div></div>)}
        </nav>
      </div>

      <main className="mx-auto max-w-[1800px] px-4 py-6 sm:px-6 lg:px-8"><CateringBootstrap><Outlet /></CateringBootstrap></main>
    </div>
  );
}
