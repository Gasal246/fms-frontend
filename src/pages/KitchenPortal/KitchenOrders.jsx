import { useMemo, useState } from 'react';
import { ClipboardList, Eye, Printer } from 'lucide-react';
import { useKitchenOrderActionMutation } from '../../features/catering/cateringApi';
import { destinationName, nameOf, ORDER_ACTIONS } from '../../features/catering/kitchenPortalData';
import { useToast } from '../../context/ToastContext';
import { ExportButtons, Modal, PageHeader, primaryButton, SearchToolbar, secondaryButton, Select, StatusBadge, Table } from '../apm/catering/components/CateringUI';
import { useKitchenWorkspace } from './KitchenManagerLayout';

export default function KitchenOrders() {
  const { workspace, refetch } = useKitchenWorkspace();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [viewing, setViewing] = useState(null);
  const [runAction, actionState] = useKitchenOrderActionMutation();
  const orders = useMemo(() => (workspace?.kitchenOrders || []).filter((row) => (!status || row.status === status) && JSON.stringify(row).toLowerCase().includes(query.toLowerCase())), [workspace?.kitchenOrders, query, status]);
  const scheduleName = (id) => nameOf(workspace?.schedules, id);
  const categoryName = (id) => nameOf(workspace?.categories, id);

  const advance = async (order) => {
    const next = ORDER_ACTIONS[order.status];
    if (!next) return;
    try {
      await runAction({ id: order.id, action: next.action, expectedStatus: order.status, version: order.version }).unwrap();
      toast.success(`Order moved to ${next.action === 'accept' ? 'Accepted' : next.action === 'start_preparing' ? 'Preparing' : 'Ready'}`);
      refetch();
    } catch (error) {
      toast.error(error?.data?.message || error?.message || 'Order could not be updated');
    }
  };

  const columns = [
    { key: 'code', label: 'Order' },
    { key: 'date', label: 'Service date' },
    { key: 'scheduleId', label: 'Schedule', render: (row) => scheduleName(row.scheduleId) },
    { key: 'categoryId', label: 'Category', render: (row) => categoryName(row.categoryId) },
    { key: 'destinationCount', label: 'Destinations', render: (row) => row.destinationCount ?? row.lines?.length ?? 0 },
    { key: 'quantity', label: 'Quantity', render: (row) => <strong>{Number(row.quantity || 0).toLocaleString()}</strong> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> },
  ];

  return <>
    <PageHeader title="Kitchen Orders" description="Accept confirmed demand, start preparation, mark orders ready, and inspect every destination line." icon={ClipboardList} eyebrow="Kitchen Manager" actions={<ExportButtons rows={orders} columns={columns} filename="kitchen-orders" />} />
    <SearchToolbar query={query} setQuery={setQuery}><div className="w-44"><Select options={['Sent', 'Accepted', 'Preparing', 'Ready', 'Dispatched', 'Received', 'Completed'].map((name) => ({ id: name, name }))} value={status} onChange={setStatus} placeholder="All statuses" /></div></SearchToolbar>
    <Table rows={orders} columns={columns} empty="No kitchen orders match this view" actions={(row) => <div className="flex justify-end gap-1">
      <button onClick={() => setViewing(row)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700" title="View order"><Eye size={16} /></button>
      {ORDER_ACTIONS[row.status] && <button disabled={actionState.isLoading} onClick={() => advance(row)} className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700 hover:bg-violet-100 disabled:opacity-50 dark:bg-violet-500/10 dark:text-violet-300">{ORDER_ACTIONS[row.status].label}</button>}
    </div>} />

    <Modal open={Boolean(viewing)} title={viewing?.code || 'Order details'} description={`${viewing?.date || ''} · ${scheduleName(viewing?.scheduleId)} · ${categoryName(viewing?.categoryId)}`} onClose={() => setViewing(null)} size="max-w-4xl" footer={<><button onClick={() => window.print()} className={secondaryButton}><Printer size={16} /> Print</button>{ORDER_ACTIONS[viewing?.status] && <button disabled={actionState.isLoading} onClick={() => advance(viewing)} className={primaryButton}>{ORDER_ACTIONS[viewing.status].label}</button>}</>}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-900"><div><p className="text-xs text-gray-400">Total quantity</p><p className="text-2xl font-black text-gray-900 dark:text-white">{Number(viewing?.quantity || 0).toLocaleString()}</p></div><StatusBadge value={viewing?.status} /></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b border-gray-200 text-[11px] uppercase text-gray-400 dark:border-gray-700"><tr><th className="p-3">Destination</th><th className="p-3">Counter</th><th className="p-3">Expected</th><th className="p-3">Preorder</th><th className="p-3">Adjustment</th><th className="p-3">Final</th></tr></thead><tbody className="divide-y divide-gray-100 dark:divide-gray-700">{(viewing?.lines || []).map((line) => <tr key={line.id || line.demandId}><td className="p-3"><p className="font-semibold text-gray-800 dark:text-gray-100">{destinationName(workspace, line.destinationType, line.destinationId)}</p><p className="text-[10px] text-gray-400">{line.destinationType}</p></td><td className="p-3">{nameOf(workspace?.counters, line.counterId)}</td><td className="p-3">{line.expected || 0}</td><td className="p-3">{line.preorder || 0}</td><td className="p-3">{line.adjustment || 0}</td><td className="p-3 font-bold">{line.quantity || line.final || 0}</td></tr>)}</tbody></table></div>
    </Modal>
  </>;
}
