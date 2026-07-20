import { useState } from 'react';
import { Printer, ScrollText } from 'lucide-react';
import { useGetKitchenPreparationSheetQuery } from '../../features/catering/cateringApi';
import { destinationName, nameOf, tomorrow } from '../../features/catering/kitchenPortalData';
import { ExportButtons, PageHeader, panelClass, secondaryButton, StatusBadge, Table } from '../apm/catering/components/CateringUI';
import { useKitchenWorkspace } from './KitchenManagerLayout';

export default function KitchenPreparationSheet() {
  const { selectedKitchenId, selectedKitchen, workspace } = useKitchenWorkspace();
  const [date, setDate] = useState(tomorrow);
  const { data = { totals: [], destinations: [] }, isFetching, error } = useGetKitchenPreparationSheetQuery({ kitchenId: selectedKitchenId, date }, { skip: !selectedKitchenId });
  const totals = data.totals || [];
  const destinations = data.destinations || [];
  const totalColumns = [
    { key: 'scheduleId', label: 'Schedule', render: (row) => nameOf(workspace?.schedules, row.scheduleId), value: (row) => nameOf(workspace?.schedules, row.scheduleId) },
    { key: 'categoryId', label: 'Category', render: (row) => nameOf(workspace?.categories, row.categoryId), value: (row) => nameOf(workspace?.categories, row.categoryId) },
    { key: 'count', label: 'Prepare', render: (row) => <strong className="text-lg">{Number(row.count || 0).toLocaleString()}</strong> },
  ];
  const destinationColumns = [
    { key: 'scheduleId', label: 'Schedule', render: (row) => nameOf(workspace?.schedules, row.scheduleId) },
    { key: 'categoryId', label: 'Category', render: (row) => nameOf(workspace?.categories, row.categoryId) },
    { key: 'destinationType', label: 'Type', render: (row) => <StatusBadge value={row.destinationType} /> },
    { key: 'destinationId', label: 'Camp / Work site', render: (row) => destinationName(workspace, row.destinationType, row.destinationId) },
    { key: 'count', label: 'Quantity', render: (row) => <strong>{Number(row.count || 0).toLocaleString()}</strong> },
  ];

  return <>
    <PageHeader title="Printable Chef Sheet" description={`Preparation plan for ${selectedKitchen?.name || 'the selected kitchen'}, grouped by schedule, category, and destination.`} icon={ScrollText} eyebrow="Kitchen Manager" actions={<><ExportButtons rows={destinations} columns={destinationColumns} filename={`chef-sheet-${date}`} /><button onClick={() => window.print()} className={secondaryButton}><Printer size={16} /> Print kitchen copy</button></>} />
    <div className={`${panelClass} mb-5 flex flex-col gap-3 p-4 print:border-0 print:shadow-none sm:flex-row sm:items-end sm:justify-between`}><label className="text-sm font-semibold text-gray-700 dark:text-gray-200"><span className="block text-xs text-gray-400">Service date</span><input type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-1 rounded-xl border-gray-200 bg-white text-sm dark:border-gray-700 dark:bg-gray-900" /></label><div className="text-right"><p className="text-xs text-gray-400">Total portions</p><p className="text-3xl font-black text-violet-600">{totals.reduce((sum, row) => sum + Number(row.count || 0), 0).toLocaleString()}</p></div></div>
    {error && <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error?.data?.message || 'Preparation sheet could not be loaded.'}</div>}
    <div className={isFetching ? 'opacity-60' : ''}>
      <h2 className="mb-3 font-bold text-gray-900 dark:text-white">Kitchen totals</h2><Table rows={totals} columns={totalColumns} empty="No confirmed preparation for this date" />
      <h2 className="mb-3 mt-6 font-bold text-gray-900 dark:text-white">Destination breakdown</h2><Table rows={destinations} columns={destinationColumns} empty="No destination lines for this date" />
    </div>
  </>;
}
