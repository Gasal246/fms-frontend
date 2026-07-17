import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { ExportButtons, PageHeader, panelClass, SearchToolbar, Select, StatusBadge, Table } from '../../apm/catering/components/CateringUI';
import useCompanyCatering from './useCompanyCatering';

const today = () => new Date().toISOString().slice(0, 10);
const nameOf = (rows, id) => rows.find((row) => row.id === id)?.name || '—';

const reportTabs = [
  { id: 'staff', label: 'Staff Collection' },
  { id: 'schedule', label: 'Schedule Collection' },
  { id: 'worksite', label: 'Work-site Food Count' },
  { id: 'missed', label: 'Missed Collection' },
  { id: 'preorder', label: 'Preorders' },
];

export default function CompanyCateringReports() {
  const { catering, companyId, staff, workSites } = useCompanyCatering();
  const [report, setReport] = useState('staff');
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ from: today(), to: today(), workSiteId: '', scheduleId: '', status: '' });
  const staffIds = useMemo(() => new Set(staff.map((item) => item.id)), [staff]);
  const activeAssignments = useMemo(() => new Map(catering.staffWorkSiteAssignments.filter((item) => item.companyId === companyId && item.status === 1).map((item) => [item.staffId, item.workSiteId])), [catering.staffWorkSiteAssignments, companyId]);
  const allocations = catering.companyStaffCateringAllocations.filter((item) => item.companyId === companyId && item.status === 'Active' && item.effectiveFrom <= filters.to && (!item.effectiveTo || item.effectiveTo >= filters.from) && (!filters.workSiteId || item.workSiteId === filters.workSiteId) && (!filters.scheduleId || item.scheduleIds.includes(filters.scheduleId)));
  const logs = catering.servingLogs.filter((item) => staffIds.has(item.tenantId) && item.date >= filters.from && item.date <= filters.to && (!filters.scheduleId || item.scheduleId === filters.scheduleId));
  const preorders = catering.preorderRequests.filter((item) => staffIds.has(item.tenantId) && item.date >= filters.from && item.date <= filters.to && (!filters.scheduleId || item.toScheduleId === filters.scheduleId));

  const reportData = useMemo(() => {
    if (report === 'staff') return staff.map((person) => {
      const personAllocations = allocations.filter((item) => item.staffId === person.id);
      const expected = personAllocations.reduce((sum, item) => sum + item.scheduleIds.length * Number(item.collectionLimit || 1), 0);
      const collected = logs.filter((item) => item.tenantId === person.id && item.status === 'Collected').length;
      return { id: person.id, staff: person.name, employeeId: person.employeeId, workSite: nameOf(workSites, activeAssignments.get(person.id)), expected, collected, missed: Math.max(0, expected - collected), preorders: preorders.filter((item) => item.tenantId === person.id).length, status: expected ? 'Allocated' : 'Not Allocated' };
    });
    if (report === 'schedule') return catering.schedules.filter((schedule) => !filters.scheduleId || schedule.id === filters.scheduleId).map((schedule) => {
      const expected = allocations.reduce((sum, item) => sum + (item.scheduleIds.includes(schedule.id) ? Number(item.collectionLimit || 1) : 0), 0);
      const collected = logs.filter((item) => item.scheduleId === schedule.id && item.status === 'Collected').length;
      return { id: schedule.id, schedule: schedule.name, expected, collected, missed: Math.max(0, expected - collected), collectionRate: expected ? `${Math.round((collected / expected) * 100)}%` : '0%', status: schedule.status };
    });
    if (report === 'worksite') return workSites.filter((site) => !filters.workSiteId || site.id === filters.workSiteId).map((site) => {
      const assignedIds = new Set([...activeAssignments.entries()].filter(([, siteId]) => siteId === site.id).map(([staffId]) => staffId));
      const siteAllocations = allocations.filter((item) => item.workSiteId === site.id);
      const expected = siteAllocations.reduce((sum, item) => sum + item.scheduleIds.length * Number(item.collectionLimit || 1), 0);
      const collected = logs.filter((item) => assignedIds.has(item.tenantId) && item.status === 'Collected').length;
      return { id: site.id, workSite: site.name, assignedStaff: assignedIds.size, expected, collected, missed: Math.max(0, expected - collected), preorders: preorders.filter((item) => assignedIds.has(item.tenantId)).length, status: site.status };
    });
    if (report === 'missed') return allocations.flatMap((allocation) => allocation.scheduleIds.map((scheduleId) => {
      const collected = logs.some((item) => item.tenantId === allocation.staffId && item.scheduleId === scheduleId && item.status === 'Collected');
      return collected ? null : { id: `${allocation.id}_${scheduleId}`, staff: nameOf(staff, allocation.staffId), employeeId: staff.find((item) => item.id === allocation.staffId)?.employeeId || '', workSite: nameOf(workSites, allocation.workSiteId), schedule: nameOf(catering.schedules, scheduleId), date: filters.from === filters.to ? filters.from : `${filters.from} – ${filters.to}`, status: 'Missed' };
    }).filter(Boolean));
    return preorders.map((item) => ({ id: item.id, date: item.date, staff: nameOf(staff, item.tenantId), fromSchedule: nameOf(catering.schedules, item.fromScheduleId), toSchedule: nameOf(catering.schedules, item.toScheduleId), category: nameOf(catering.categories, item.categoryId), workSite: nameOf(workSites, activeAssignments.get(item.tenantId)), status: item.status }));
  }, [activeAssignments, allocations, catering.categories, catering.schedules, filters.from, filters.scheduleId, filters.to, filters.workSiteId, logs, preorders, report, staff, workSites]);
  const rows = reportData.filter((row) => (!query || JSON.stringify(row).toLowerCase().includes(query.toLowerCase())) && (!filters.status || row.status === filters.status));
  const allColumns = {
    staff: [{ key: 'staff', label: 'Staff' }, { key: 'employeeId', label: 'Employee ID' }, { key: 'workSite', label: 'Work Site' }, { key: 'expected', label: 'Expected' }, { key: 'collected', label: 'Collected' }, { key: 'missed', label: 'Missed' }, { key: 'preorders', label: 'Preorders' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }],
    schedule: [{ key: 'schedule', label: 'Schedule' }, { key: 'expected', label: 'Expected' }, { key: 'collected', label: 'Collected' }, { key: 'missed', label: 'Missed' }, { key: 'collectionRate', label: 'Collection Rate' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }],
    worksite: [{ key: 'workSite', label: 'Work Site' }, { key: 'assignedStaff', label: 'Assigned Staff' }, { key: 'expected', label: 'Expected' }, { key: 'collected', label: 'Collected' }, { key: 'missed', label: 'Missed' }, { key: 'preorders', label: 'Preorders' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }],
    missed: [{ key: 'date', label: 'Date' }, { key: 'staff', label: 'Staff' }, { key: 'employeeId', label: 'Employee ID' }, { key: 'workSite', label: 'Work Site' }, { key: 'schedule', label: 'Schedule' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }],
    preorder: [{ key: 'date', label: 'Date' }, { key: 'staff', label: 'Staff' }, { key: 'workSite', label: 'Work Site' }, { key: 'fromSchedule', label: 'Collect From' }, { key: 'toSchedule', label: 'Collect To' }, { key: 'category', label: 'Category' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }],
  };
  const columns = allColumns[report];
  return <>
    <PageHeader title="Company Catering Reports" description="Review collections, expected food counts, missed meals, and preorders for your company only." icon={BarChart3} actions={<ExportButtons rows={rows} columns={columns} filename={`company-catering-${report}`} />} />
    <div className={`${panelClass} mb-4 p-4 print:hidden`}><div className="flex flex-wrap gap-2">{reportTabs.map((item) => <button key={item.id} onClick={() => setReport(item.id)} className={`rounded-xl px-3 py-2 text-xs font-bold ${report === item.id ? 'bg-violet-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-300'}`}>{item.label}</button>)}</div></div>
    <div className={`${panelClass} mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-7 print:hidden`}><div className="lg:col-span-2"><SearchToolbar query={query} setQuery={setQuery} /></div><input type="date" value={filters.from} onChange={(event) => setFilters({ ...filters, from: event.target.value })} className="w-full rounded-xl border-gray-200 bg-white text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100" /><input type="date" value={filters.to} onChange={(event) => setFilters({ ...filters, to: event.target.value })} className="w-full rounded-xl border-gray-200 bg-white text-sm dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100" /><Select options={workSites} value={filters.workSiteId} onChange={(workSiteId) => setFilters({ ...filters, workSiteId })} placeholder="All work sites" /><Select options={catering.schedules} value={filters.scheduleId} onChange={(scheduleId) => setFilters({ ...filters, scheduleId })} placeholder="All schedules" /><Select options={[...new Set(reportData.map((row) => row.status).filter(Boolean))].map((name) => ({ id: name, name }))} value={filters.status} onChange={(status) => setFilters({ ...filters, status })} placeholder="All statuses" /></div>
    <div className="mb-3 flex items-center justify-between"><div><h2 className="font-bold text-gray-900 dark:text-white">{reportTabs.find((item) => item.id === report)?.label}</h2><p className="text-xs text-gray-400">{rows.length} company-scoped record{rows.length === 1 ? '' : 's'}</p></div><StatusBadge value="Company Only" /></div><Table rows={rows} columns={columns} />
  </>;
}
