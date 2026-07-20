import { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useGetKitchenReportQuery } from '../../features/catering/cateringApi';
import { nameOf, reportGroupName } from '../../features/catering/kitchenPortalData';
import { ExportButtons, PageHeader, panelClass, SearchToolbar, StatusBadge, Table } from '../apm/catering/components/CateringUI';
import { useKitchenWorkspace } from './KitchenManagerLayout';

const reportTypes = [
  { id: 'prepared-vs-dispatched', name: 'Prepared vs dispatched' },
  { id: 'shortage', name: 'Shortages' },
  { id: 'category', name: 'Category preparation' },
  { id: 'camp', name: 'Camp supply' },
  { id: 'work-site', name: 'Work-site supply' },
];

const initialDates = () => {
  const to = new Date();
  const from = new Date(); from.setDate(from.getDate() - 30);
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
};

export default function KitchenReports() {
  const { selectedKitchenId, workspace } = useKitchenWorkspace();
  const [type, setType] = useState('prepared-vs-dispatched');
  const [dates, setDates] = useState(initialDates);
  const [query, setQuery] = useState('');
  const { data = [], isFetching, error } = useGetKitchenReportQuery({ kitchenId: selectedKitchenId, type, ...dates }, { skip: !selectedKitchenId });
  const rows = useMemo(() => data.filter((row) => JSON.stringify(row).toLowerCase().includes(query.toLowerCase())), [data, query]);
  const grouped = ['category', 'camp', 'work-site'].includes(type);
  const columns = grouped ? [
    { key: 'groupId', label: type === 'category' ? 'Category' : type === 'camp' ? 'Camp' : 'Work site', render: (row) => reportGroupName(workspace, type, row.groupId), value: (row) => reportGroupName(workspace, type, row.groupId) },
    { key: 'scheduleId', label: 'Schedule', render: (row) => nameOf(workspace?.schedules, row.scheduleId), value: (row) => nameOf(workspace?.schedules, row.scheduleId) },
    { key: 'prepared', label: 'Prepared' }, { key: 'dispatched', label: 'Dispatched' }, { key: 'shortage', label: 'Shortage' },
  ] : [
    { key: 'date', label: 'Date' }, { key: 'orderCode', label: 'Order' },
    { key: 'scheduleId', label: 'Schedule', render: (row) => nameOf(workspace?.schedules, row.scheduleId), value: (row) => nameOf(workspace?.schedules, row.scheduleId) },
    { key: 'categoryId', label: 'Category', render: (row) => nameOf(workspace?.categories, row.categoryId), value: (row) => nameOf(workspace?.categories, row.categoryId) },
    { key: 'prepared', label: 'Prepared' }, { key: 'dispatched', label: 'Dispatched' }, { key: 'shortage', label: 'Shortage' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> },
  ];
  const definition = reportTypes.find((row) => row.id === type);

  return <>
    <PageHeader title="Kitchen Reports" description="Compare prepared and dispatched quantities, investigate shortages, and export kitchen supply views." icon={BarChart3} eyebrow="Kitchen Manager" actions={<ExportButtons rows={rows} columns={columns} filename={`kitchen-${type}-${dates.from}-${dates.to}`} />} />
    <div className={`${panelClass} mb-4 p-4 print:hidden`}>
      <div className="flex flex-wrap gap-2">{reportTypes.map((item) => <button key={item.id} onClick={() => setType(item.id)} className={`rounded-xl px-3 py-2 text-xs font-bold ${type === item.id ? 'bg-violet-600 text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-700'}`}>{item.name}</button>)}</div>
      <div className="mt-4 flex flex-wrap gap-3"><label className="text-xs font-semibold text-gray-500">From<input type="date" value={dates.from} onChange={(event) => setDates({ ...dates, from: event.target.value })} className="ml-2 rounded-xl border-gray-200 bg-white text-sm dark:border-gray-700 dark:bg-gray-900" /></label><label className="text-xs font-semibold text-gray-500">To<input type="date" value={dates.to} min={dates.from} onChange={(event) => setDates({ ...dates, to: event.target.value })} className="ml-2 rounded-xl border-gray-200 bg-white text-sm dark:border-gray-700 dark:bg-gray-900" /></label></div>
    </div>
    <SearchToolbar query={query} setQuery={setQuery} />
    <div className="mb-3 flex items-center justify-between"><div><h2 className="font-bold text-gray-900 dark:text-white">{definition?.name}</h2><p className="text-xs text-gray-400">{rows.length} rows in the selected period</p></div>{isFetching && <StatusBadge value="Refreshing" />}</div>
    {error ? <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error?.data?.message || 'The report could not be loaded.'}</div> : <Table rows={rows} columns={columns} empty="No report data in this period" />}
  </>;
}
