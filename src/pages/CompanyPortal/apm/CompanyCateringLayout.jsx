import { BarChart3, BriefcaseBusiness, ChefHat, ClipboardList, Gauge, Home, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import CateringBootstrap from '../../../features/catering/CateringBootstrap';

const links = [
  { to: '/company/apm/catering', label: 'Overview', icon: Gauge, end: true },
  { to: '/company/apm/catering/work-sites', label: 'Work Sites', icon: BriefcaseBusiness },
  { to: '/company/apm/catering/allocation', label: 'Staff Allocation', icon: Users },
  { to: '/company/apm/catering/reports', label: 'Reports', icon: BarChart3 },
];

function WorkspaceLink({ item }) {
  const LinkIcon = item.icon;
  return <NavLink to={item.to} end={item.end} className={({ isActive }) => `inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${isActive ? 'bg-white text-violet-700 shadow-sm dark:bg-gray-800 dark:text-violet-300' : 'text-gray-500 hover:text-violet-600 dark:text-gray-400'}`}><LinkIcon size={14} />{item.label}</NavLink>;
}

export default function CompanyCateringLayout() {
  const catering = useSelector((state) => state.catering);
  const company = catering.masters?.companies?.[0] || { name: 'Company' };
  return <div className="company-catering min-h-full bg-gray-50 dark:bg-gray-900">
    <div className="border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-700 dark:bg-gray-800 print:hidden sm:px-6 lg:px-8"><div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500 text-white"><ChefHat size={20} /></div><div><div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-gray-400"><NavLink to="/company/apm" className="hover:text-violet-500">APM</NavLink><span>/</span><span>Catering</span></div><p className="text-sm font-bold text-gray-900 dark:text-white">{company.name}</p></div></div><nav className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-gray-50 p-1 dark:bg-gray-900" aria-label="Company Catering navigation">{links.map((item) => <WorkspaceLink key={item.to} item={item} />)}</nav></div></div>
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8"><CateringBootstrap><Outlet /></CateringBootstrap></main>
  </div>;
}
