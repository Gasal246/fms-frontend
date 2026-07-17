import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Activity, Beef, Building2, CalendarDays, ChefHat, ClipboardList, LayoutDashboard, MonitorSmartphone, PackageCheck, Server, ShoppingBasket, Store, Trash2, Users, UtensilsCrossed } from 'lucide-react';
import { getDashboardMetrics } from '../../../features/catering/cateringData';
import { Field, inputClass, MetricCard, PageHeader, panelClass, RecordsPage, Select, StatusBadge } from './components/CateringUI';

const statusOptions = [{ id: 'Active', name: 'Active' }, { id: 'Inactive', name: 'Inactive' }];

export default function CateringDashboard() {
  const state = useSelector((root) => root.catering);
  const [filters, setFilters] = useState({ camp: '', zone: '', dining: '', site: '', kitchen: '', schedule: '', date: new Date().toISOString().slice(0, 10) });
  const base = getDashboardMetrics(state, filters.date);
  const filteredDemands = state.demands.filter((row) => (!filters.kitchen || row.kitchenId === filters.kitchen) && (!filters.schedule || row.scheduleId === filters.schedule) && (!filters.camp || row.destinationId === filters.camp) && (!filters.site || row.destinationId === filters.site));
  const expected = filters.kitchen || filters.schedule || filters.camp || filters.site ? filteredDemands.reduce((sum, row) => sum + row.final, 0) : base.expectedMeals;
  const metrics = [
    ['Today expected meals', expected, ShoppingBasket, 'violet', 'Confirmed demand'],
    ['Today collected meals', base.collectedMeals, PackageCheck, 'emerald', 'Final serving scans'],
    ['Active kitchens', base.activeKitchens, ChefHat, 'amber', 'Operational'],
    ['Active camps', base.activeCamps, Building2, 'sky', 'Catering enabled'],
    ['Active dining areas', base.activeDiningAreas, UtensilsCrossed, 'emerald', 'Across selected camps'],
    ['Active counters', base.activeCounters, Store, 'violet', 'Dining and work sites'],
    ['Active tablets', base.activeTablets, MonitorSmartphone, 'sky', 'Activated machines'],
    ['Pending kitchen orders', base.pendingKitchenOrders, ClipboardList, 'amber', 'Require completion'],
    ['Pending dispatches', base.pendingDispatches, Activity, 'amber', 'In delivery flow'],
    ['Wastage today', base.wastageToday, Trash2, 'rose', 'Recorded portions'],
    ['Preorders today', base.preordersToday, CalendarDays, 'violet', 'All schedules'],
    ['Local server sync', base.syncHealth, Server, base.syncHealth.startsWith(`${state.localServers.length}/`) ? 'emerald' : 'rose', 'Healthy servers'],
  ];
  const maxDemand = Math.max(...filteredDemands.map((row) => row.final), 1);

  return <>
    <PageHeader title="Catering Dashboard" description="Live operational view of demand, serving, kitchen activity, delivery, wastage, and offline synchronization." icon={LayoutDashboard} />
    <div className={`${panelClass} mb-5 grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 print:hidden`}>
      <Select options={state.masters.camps} value={filters.camp} onChange={(camp) => setFilters({ ...filters, camp, zone: '', dining: '' })} placeholder="All camps" />
      <Select options={state.masters.zones.filter((z) => !filters.camp || z.campId === filters.camp)} value={filters.zone} onChange={(zone) => setFilters({ ...filters, zone })} placeholder="All zones" />
      <Select options={state.diningAreas.filter((d) => !filters.camp || d.campId === filters.camp)} value={filters.dining} onChange={(dining) => setFilters({ ...filters, dining })} placeholder="All dining areas" />
      <Select options={state.workSites} value={filters.site} onChange={(site) => setFilters({ ...filters, site })} placeholder="All work sites" />
      <Select options={state.kitchens} value={filters.kitchen} onChange={(kitchen) => setFilters({ ...filters, kitchen })} placeholder="All kitchens" />
      <Select options={state.schedules} value={filters.schedule} onChange={(schedule) => setFilters({ ...filters, schedule })} placeholder="All schedules" />
      <input type="date" value={filters.date} onChange={(e) => setFilters({ ...filters, date: e.target.value })} className={inputClass} />
    </div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">{metrics.map(([label, value, icon, tone, detail]) => <MetricCard key={label} label={label} value={typeof value === 'number' ? value.toLocaleString() : value} icon={icon} tone={tone} detail={detail} />)}</div>
    <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
      <div className={`${panelClass} p-5`}><div className="flex items-center justify-between"><div><h2 className="font-bold text-gray-900 dark:text-white">Tomorrow demand</h2><p className="text-xs text-gray-400">Final quantity by schedule and category</p></div><StatusBadge value={`${filteredDemands.length} lines`} /></div><div className="mt-5 space-y-4">{filteredDemands.map((row) => { const schedule = state.schedules.find((item) => item.id === row.scheduleId)?.name; const category = state.categories.find((item) => item.id === row.categoryId)?.name; return <div key={row.id}><div className="mb-1.5 flex items-center justify-between gap-3 text-xs"><span className="truncate font-semibold text-gray-700 dark:text-gray-200">{schedule} · {category}</span><span className="font-bold tabular-nums text-gray-900 dark:text-white">{row.final}</span></div><div className="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700"><div className="h-full rounded-full bg-gradient-to-r from-violet-500 to-emerald-400" style={{ width: `${(row.final / maxDemand) * 100}%` }} /></div></div>; })}</div></div>
      <div className={`${panelClass} p-5`}><div><h2 className="font-bold text-gray-900 dark:text-white">Operational attention</h2><p className="text-xs text-gray-400">Items that need Client Admin review</p></div><div className="mt-4 space-y-3">{[
        { label: 'Kitchen orders in progress', value: base.pendingKitchenOrders, tone: 'bg-amber-500', detail: 'Review or advance order status' },
        { label: 'Dispatches not completed', value: base.pendingDispatches, tone: 'bg-violet-500', detail: 'Track delivery and receiving' },
        { label: 'Failed sync logs', value: state.localServers.reduce((s, r) => s + r.failedLogs, 0), tone: 'bg-rose-500', detail: 'Retry camp server synchronization' },
        { label: 'Pending preorder approvals', value: state.preorderRequests.filter((r) => r.status === 'Pending').length, tone: 'bg-emerald-500', detail: 'Approve before cutoff' },
      ].map((item) => <div key={item.label} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3 dark:border-gray-700"><span className={`h-2.5 w-2.5 rounded-full ${item.tone}`} /><div className="min-w-0 flex-1"><p className="truncate text-xs font-bold text-gray-800 dark:text-gray-100">{item.label}</p><p className="truncate text-[10px] text-gray-400">{item.detail}</p></div><span className="text-lg font-black text-gray-900 dark:text-white">{item.value}</span></div>)}</div></div>
    </div>
  </>;
}

export function CateringSetup() {
  const [tab, setTab] = useState('schedules');
  const state = useSelector((root) => root.catering);
  const tabs = [{ id: 'schedules', label: 'Schedules' }, { id: 'categories', label: 'Categories' }, { id: 'grades', label: 'Grades' }];
  const scheduleColumns = [
    { key: 'name', label: 'Schedule' }, { key: 'startTime', label: 'Starts' }, { key: 'endTime', label: 'Ends' }, { key: 'bufferMinutes', label: 'Buffer', render: (r) => `${r.bufferMinutes || 0} min` }, { key: 'displayOrder', label: 'Order' }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> },
  ];
  const categoryColumns = [{ key: 'name', label: 'Category' }, { key: 'group', label: 'Nationality / Group' }, { key: 'state', label: 'State / Province' }, { key: 'foodType', label: 'Food Type', render: (r) => <StatusBadge value={r.foodType} /> }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }];
  const gradeColumns = [{ key: 'name', label: 'Grade' }, { key: 'categories', label: 'Mapped Categories', exportValue: (r) => r.categories.map((id) => state.categories.find((c) => c.id === id)?.name).filter(Boolean).join('; '), render: (r) => <div className="flex flex-wrap gap-1">{r.categories.map((id) => <span key={id} className="rounded bg-gray-100 px-2 py-1 text-[10px] font-semibold dark:bg-gray-700">{state.categories.find((c) => c.id === id)?.name}</span>)}</div> }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }];
  return <div>
    <div className="mb-5 flex flex-wrap gap-2 print:hidden">{tabs.map((item) => <button key={item.id} onClick={() => setTab(item.id)} className={`rounded-xl px-4 py-2 text-sm font-bold ${tab === item.id ? 'bg-violet-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300'}`}>{item.label}</button>)}</div>
    {tab === 'schedules' && <RecordsPage title="Schedules Setup" description="Create serving windows and buffer rules. Dish-level meal management is intentionally excluded." icon={CalendarDays} entity="schedules" columns={scheduleColumns} createDefaults={{ name: '', startTime: '06:00', endTime: '09:00', bufferMinutes: 60, displayOrder: state.schedules.length + 1, status: 'Active' }} formFields={({ form, setForm }) => <><Field label="Schedule name" required><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Status" required><Select options={statusOptions} value={form.status} onChange={(status) => setForm({ ...form, status })} /></Field><Field label="Start time" required><input type="time" className={inputClass} value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} /></Field><Field label="End time" required><input type="time" className={inputClass} value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} /></Field><Field label="Buffer (minutes)"><input type="number" min="0" className={inputClass} value={form.bufferMinutes} onChange={(e) => setForm({ ...form, bufferMinutes: Number(e.target.value) })} /></Field><Field label="Display order"><input type="number" min="1" className={inputClass} value={form.displayOrder} onChange={(e) => setForm({ ...form, displayOrder: Number(e.target.value) })} /></Field></>} />}
    {tab === 'categories' && <RecordsPage title="Categories Setup" description="Map workforce groups to category-based food entitlements." icon={Beef} entity="categories" columns={categoryColumns} createDefaults={{ name: '', group: '', state: '', foodType: 'Mixed', description: '', status: 'Active' }} formFields={({ form, setForm }) => <><Field label="Category name" required><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Nationality / Group" required><input className={inputClass} value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} /></Field><Field label="State / Province"><input className={inputClass} value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} /></Field><Field label="Food type" required><Select options={['Veg', 'Non-Veg', 'Mixed', 'Custom'].map((name) => ({ id: name, name }))} value={form.foodType} onChange={(foodType) => setForm({ ...form, foodType })} /></Field><Field label="Description"><textarea className={inputClass} rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field><Field label="Status"><Select options={statusOptions} value={form.status} onChange={(status) => setForm({ ...form, status })} /></Field></>} />}
    {tab === 'grades' && <RecordsPage title="Grades Setup" description="Control which meal categories are available to each workforce grade." icon={Users} entity="grades" columns={gradeColumns} createDefaults={{ name: '', categories: [], status: 'Active' }} formFields={({ form, setForm }) => <><Field label="Grade name" required><input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field><Field label="Status"><Select options={statusOptions} value={form.status} onChange={(status) => setForm({ ...form, status })} /></Field><div className="sm:col-span-2"><Field label="Mapped categories"><div className="grid gap-2 sm:grid-cols-2">{state.categories.map((category) => <label key={category.id} className="flex items-center gap-2 rounded-xl border border-gray-200 p-3 text-xs dark:border-gray-700"><input type="checkbox" checked={form.categories.includes(category.id)} onChange={() => setForm({ ...form, categories: form.categories.includes(category.id) ? form.categories.filter((id) => id !== category.id) : [...form.categories, category.id] })} />{category.name}</label>)}</div></Field></div></>} />}
  </div>;
}
