import { ArrowRight, BriefcaseBusiness, CalendarClock, CheckCircle2, ClipboardList, PieChart, Plus, Users, UtensilsCrossed, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getCompanyCateringMetrics } from '../../../features/catering/cateringData';
import { MetricCard, PageHeader, panelClass, StatusBadge, Table } from '../../apm/catering/components/CateringUI';
import useCompanyCatering from './useCompanyCatering';

function QuickAction({ to, icon, label, description }) {
  const ActionIcon = icon;
  return <Link to={to} className="group flex items-center gap-3 rounded-xl border border-gray-100 p-3 hover:border-violet-200 hover:bg-violet-50/50 dark:border-gray-700 dark:hover:border-violet-500/30 dark:hover:bg-violet-500/5"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gray-100 text-gray-500 group-hover:bg-violet-100 group-hover:text-violet-600 dark:bg-gray-700 dark:text-gray-300"><ActionIcon size={17} /></span><span className="min-w-0 flex-1"><span className="block text-xs font-bold text-gray-800 dark:text-gray-100">{label}</span><span className="block truncate text-[10px] text-gray-400">{description}</span></span><ArrowRight size={14} className="text-gray-300 group-hover:text-violet-500" /></Link>;
}

export default function CompanyCateringOverview() {
  const { catering, companyId, workSites } = useCompanyCatering();
  const today = new Date().toISOString().slice(0, 10);
  const metrics = getCompanyCateringMetrics(catering, companyId, today);
  const recent = catering.companyStaffCateringAllocations.filter((item) => item.companyId === companyId).sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt))).slice(0, 6);
  const nameOf = (rows, id) => rows.find((row) => row.id === id)?.name || '—';
  return <>
    <PageHeader title="Company Catering Overview" description="Monitor your work sites, staff meal entitlements, preorders, collections, and missed meals." icon={UtensilsCrossed} actions={<Link to="/company/apm/catering/allocation" className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700"><Plus size={16} /> Allocate Catering</Link>} />
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><MetricCard label="Active work sites" value={metrics.activeWorkSites} icon={BriefcaseBusiness} tone="emerald" /><MetricCard label="Assigned staff" value={metrics.assignedStaff} icon={Users} tone="sky" /><MetricCard label="Active entitlements" value={metrics.activeEntitlements} icon={ClipboardList} /><MetricCard label="Expected portions" value={metrics.expectedPortions} icon={UtensilsCrossed} tone="amber" /><MetricCard label="Collected today" value={metrics.collected} icon={CheckCircle2} tone="emerald" /><MetricCard label="Missed today" value={metrics.missed} icon={XCircle} tone="rose" /><MetricCard label="Preorders today" value={metrics.preorders} icon={CalendarClock} /><MetricCard label="Collection rate" value={`${metrics.collectionRate}%`} icon={PieChart} tone="sky" /></div>
    <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(300px,1fr)]"><div><div className="mb-3 flex items-center justify-between"><div><h2 className="font-bold text-gray-900 dark:text-white">Recent Catering allocations</h2><p className="text-xs text-gray-400">Latest entitlement changes for company staff</p></div><Link className="inline-flex items-center gap-1 text-xs font-bold text-violet-600" to="/company/apm/catering/allocation">Manage <ArrowRight size={12} /></Link></div><Table rows={recent} columns={[{ key: 'staffId', label: 'Staff', render: (row) => nameOf(catering.masters.tenants, row.staffId) }, { key: 'workSiteId', label: 'Work Site', render: (row) => nameOf(workSites, row.workSiteId) }, { key: 'scheduleIds', label: 'Schedules', render: (row) => row.scheduleIds.map((id) => nameOf(catering.schedules, id)).join(', ') }, { key: 'collectionLocation', label: 'Collection' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }]} /></div><div className={`${panelClass} p-5`}><h2 className="font-bold text-gray-900 dark:text-white">Quick actions</h2><p className="mt-1 text-xs text-gray-400">Continue the most common Catering tasks.</p><div className="mt-4 space-y-2">{[
      ['/company/apm/catering/work-sites', BriefcaseBusiness, 'Manage work sites', 'Create locations and assign staff'], ['/company/apm/catering/allocation', Users, 'Bulk Catering allocation', 'Configure schedules and collection'], ['/company/apm/catering/reports', PieChart, 'Review reports', 'Collections, missed meals and preorders'],
    ].map(([to, icon, label, description]) => <QuickAction key={to} to={to} icon={icon} label={label} description={description} />)}</div></div></div>
  </>;
}
