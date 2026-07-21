import { AlertTriangle, CalendarDays, CheckCircle2, ClipboardList, Layers3, PackageCheck, Truck } from 'lucide-react';
import { useGetKitchenDashboardQuery } from '../../features/catering/cateringApi';
import { nameOf } from '../../features/catering/kitchenPortalData';
import { MetricCard, PageHeader, panelClass, StatusBadge } from '../apm/catering/components/CateringUI';
import { useKitchenWorkspace } from './KitchenManagerLayout';

export default function KitchenDashboard() {
  const { kitchens, selectedKitchenId, selectedKitchen, setSelectedKitchenId, workspace } = useKitchenWorkspace();
  const { data = {}, isFetching, error } = useGetKitchenDashboardQuery(selectedKitchenId, { skip: !selectedKitchenId });
  const metrics = [
    ['Tomorrow orders', data.tomorrowOrderCount || 0, ClipboardList, 'violet', 'Confirmed order groups'],
    ['Tomorrow quantity', data.tomorrowTotalQuantity || 0, CalendarDays, 'emerald', 'Meals to prepare'],
    ['Today dispatches', data.todayDispatchCount || 0, Truck, 'sky', 'Created today'],
    ['Pending dispatches', data.pendingDispatches || 0, PackageCheck, 'amber', 'Still in workflow'],
    ['Completed dispatches', data.completedDispatches || 0, CheckCircle2, 'emerald', 'Received or completed'],
    ['Shortage quantity', data.shortageQuantity || 0, AlertTriangle, 'rose', 'Prepared minus dispatched'],
    ['Issues', data.issueCount || 0, AlertTriangle, 'rose', 'Rejected or reported'],
  ];
  const max = Math.max(...[...(data.bySchedule || []), ...(data.byCategory || [])].map((row) => row.quantity), 1);
  const group = (title, description, rows, names) => <div className={`${panelClass} p-5`}>
    <div className="flex items-center justify-between"><div><h2 className="font-bold text-gray-900 dark:text-white">{title}</h2><p className="text-xs text-gray-400">{description}</p></div><StatusBadge value={`${rows.length} groups`} /></div>
    <div className="mt-5 space-y-4">{rows.map((row) => <div key={row.id}><div className="mb-1.5 flex items-center justify-between gap-3 text-xs"><span className="truncate font-semibold text-gray-700 dark:text-gray-200">{nameOf(names, row.id)}</span><span className="font-bold tabular-nums text-gray-900 dark:text-white">{row.quantity}</span></div><div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400" style={{ width: `${(row.quantity / max) * 100}%` }} /></div></div>)}{!rows.length && <p className="py-8 text-center text-sm text-gray-400">No preparation is scheduled for tomorrow.</p>}</div>
  </div>;

  return <>
    <PageHeader
      title={`${selectedKitchen?.name || 'Kitchen'} Dashboard`}
      description="Live preparation, dispatch, shortage, and receiving visibility for your selected kitchen."
      icon={Layers3}
      eyebrow="Kitchen Manager"
      actions={kitchens.length > 0 && <label className="flex items-center gap-2 text-sm font-semibold text-gray-600 dark:text-gray-300">
        <span>Kitchen</span>
        <select aria-label="Active kitchen" value={selectedKitchenId} onChange={(event) => setSelectedKitchenId(event.target.value)} className="max-w-64 rounded-xl border-gray-200 bg-white text-sm font-semibold text-gray-700 focus:border-violet-400 focus:ring-violet-400 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
          {kitchens.map((kitchen) => <option key={kitchen.id} value={kitchen.id}>{kitchen.name}</option>)}
        </select>
      </label>}
    />
    {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error?.data?.message || 'Dashboard metrics could not be loaded.'}</div>}
    <div className={`grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-7 ${isFetching ? 'opacity-60' : ''}`}>{metrics.map(([label, value, icon, tone, detail]) => <MetricCard key={label} label={label} value={Number(value).toLocaleString()} icon={icon} tone={tone} detail={detail} />)}</div>
    <div className="mt-5 grid gap-5 lg:grid-cols-2">
      {group('Preparation by schedule', 'Tomorrow’s confirmed quantity', data.bySchedule || [], workspace?.schedules || [])}
      {group('Preparation by category', 'Tomorrow’s confirmed quantity', data.byCategory || [], workspace?.categories || [])}
    </div>
  </>;
}
