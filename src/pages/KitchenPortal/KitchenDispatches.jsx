import { useCallback, useMemo, useState } from 'react';
import { Edit3, ExternalLink, Plus, Truck } from 'lucide-react';
import { useCreateKitchenDispatchMutation, useKitchenDispatchActionMutation, useUpdateKitchenDispatchMutation } from '../../features/catering/cateringApi';
import { destinationName, DISPATCH_ACTIONS, nameOf, outstandingForLine } from '../../features/catering/kitchenPortalData';
import { useToast } from '../../context/ToastContext';
import { ImageUpload } from '../../components/upload';
import { Field, inputClass, Modal, PageHeader, primaryButton, SearchToolbar, secondaryButton, StatusBadge, Table, Select } from '../apm/catering/components/CateringUI';
import { useKitchenWorkspace } from './KitchenManagerLayout';

const emptyForm = { orderId: '', lineId: '', counterId: '', dispatchedQuantity: 1, vehicleDetails: '', driverOrStaff: '', proofUrl: '', remarks: '' };

export default function KitchenDispatches() {
  const { workspace, refetch } = useKitchenWorkspace();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [createDispatch, createState] = useCreateKitchenDispatchMutation();
  const [updateDispatch, updateState] = useUpdateKitchenDispatchMutation();
  const [runAction, actionState] = useKitchenDispatchActionMutation();
  const dispatches = useMemo(() => (workspace?.dispatches || []).filter((row) => JSON.stringify(row).toLowerCase().includes(query.toLowerCase())), [workspace?.dispatches, query]);
  const orders = workspace?.kitchenOrders || [];
  const selectedOrder = orders.find((row) => row.id === form.orderId);
  const selectedLine = selectedOrder?.lines?.find((row) => (row.id || row.demandId) === form.lineId);
  const outstanding = selectedLine ? outstandingForLine(selectedLine, workspace?.dispatches, selectedOrder.id, editing?.id) : 0;

  const dispatchableOrders = orders.filter((order) => ['Ready', 'Dispatched'].includes(order.status) && (order.lines || []).some((line) => outstandingForLine(line, workspace?.dispatches, order.id) > 0));
  const lineOptions = (selectedOrder?.lines || []).filter((line) => editing || outstandingForLine(line, workspace?.dispatches, selectedOrder.id) > 0).map((line) => ({ id: line.id || line.demandId, name: `${destinationName(workspace, line.destinationType, line.destinationId)} · ${outstandingForLine(line, workspace?.dispatches, selectedOrder.id, editing?.id)} outstanding` }));
  const counters = (workspace?.counters || []).filter((counter) => {
    if (!selectedLine) return false;
    if (selectedLine.destinationType === 'Work Site') return counter.type === 'Work Site' && counter.workSiteId === selectedLine.destinationId;
    const diningIds = new Set((workspace?.diningAreas || []).filter((area) => area.campId === selectedLine.destinationId).map((area) => area.id));
    return counter.type === 'Dining Area' && diningIds.has(counter.diningAreaId);
  });

  const openCreate = () => { setEditing(null); setForm(emptyForm); setFormOpen(true); };
  const openEdit = (row) => {
    setEditing(row);
    setForm({ orderId: row.orderId, lineId: row.lineId, counterId: row.counterId || '', dispatchedQuantity: row.dispatchedQuantity ?? row.delivered ?? 1, vehicleDetails: row.vehicleDetails || '', driverOrStaff: row.driverOrStaff || '', proofUrl: row.proofUrl || '', remarks: row.remarks || '' });
    setFormOpen(true);
  };
  const onProofSuccess = useCallback((proofUrl) => setForm((current) => ({ ...current, proofUrl })), []);

  const save = async () => {
    if (!form.orderId || !form.lineId || Number(form.dispatchedQuantity) <= 0) { toast.error('Order, destination, and a positive quantity are required'); return; }
    try {
      const payload = { ...form, dispatchedQuantity: Number(form.dispatchedQuantity) };
      if (editing) await updateDispatch({ id: editing.id, version: editing.version, ...payload }).unwrap();
      else await createDispatch(payload).unwrap();
      toast.success(editing ? 'Dispatch updated' : 'Dispatch generated');
      setFormOpen(false); setEditing(null); refetch();
    } catch (error) { toast.error(error?.data?.message || error?.message || 'Dispatch could not be saved'); }
  };

  const advance = async (row) => {
    const next = DISPATCH_ACTIONS[row.status];
    if (!next) return;
    try {
      await runAction({ id: row.id, action: next.action, expectedStatus: row.status, version: row.version }).unwrap();
      toast.success(next.label.replace('Mark', 'Marked'));
      refetch();
    } catch (error) { toast.error(error?.data?.message || error?.message || 'Dispatch could not be advanced'); }
  };

  const columns = [
    { key: 'code', label: 'Dispatch' },
    { key: 'orderId', label: 'Order', render: (row) => orders.find((order) => order.id === row.orderId)?.code || '—' },
    { key: 'destinationId', label: 'Destination', render: (row) => <div><p className="font-semibold">{destinationName(workspace, row.destinationType, row.destinationId)}</p><p className="text-[10px] text-gray-400">{row.destinationType}</p></div> },
    { key: 'dispatchedQuantity', label: 'Sent', render: (row) => <strong>{row.dispatchedQuantity ?? row.delivered ?? 0}</strong> },
    { key: 'accepted', label: 'Received', render: (row) => <span>{Number(row.accepted || 0)} accepted / {Number(row.rejected || 0)} rejected</span> },
    { key: 'vehicleDetails', label: 'Logistics', render: (row) => <div><p>{row.vehicleDetails || '—'}</p><p className="text-[10px] text-gray-400">{row.driverOrStaff || ''}</p></div> },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> },
  ];

  return <>
    <PageHeader title="Dispatches" description="Create partial deliveries without exceeding order quantities, add optional logistics/proof, and advance dispatch status." icon={Truck} eyebrow="Kitchen Manager" actions={<button onClick={openCreate} className={primaryButton}><Plus size={16} /> New dispatch</button>} />
    <SearchToolbar query={query} setQuery={setQuery} />
    <Table rows={dispatches} columns={columns} empty="No dispatches have been generated" actions={(row) => <div className="flex justify-end gap-1">
      {['Generated', 'Ready'].includes(row.status) && <button onClick={() => openEdit(row)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700" title="Edit dispatch"><Edit3 size={16} /></button>}
      {row.proofUrl && <a href={row.proofUrl} target="_blank" rel="noreferrer" className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50" title="Open proof"><ExternalLink size={16} /></a>}
      {DISPATCH_ACTIONS[row.status] && <button disabled={actionState.isLoading} onClick={() => advance(row)} className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700 hover:bg-violet-100 disabled:opacity-50 dark:bg-violet-500/10 dark:text-violet-300">{DISPATCH_ACTIONS[row.status].label}</button>}
    </div>} />

    <Modal open={formOpen} title={editing ? `Edit ${editing.code}` : 'Generate dispatch'} description="Receiving quantities and completion status remain read-only in this workspace." onClose={() => setFormOpen(false)} size="max-w-3xl" footer={<><button onClick={() => setFormOpen(false)} className={secondaryButton}>Cancel</button><button disabled={createState.isLoading || updateState.isLoading} onClick={save} className={primaryButton}>{editing ? 'Save changes' : 'Generate dispatch'}</button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Ready order" required><Select options={(editing ? orders.filter((row) => row.id === editing.orderId) : dispatchableOrders).map((row) => ({ id: row.id, name: `${row.code} · ${row.date} · ${nameOf(workspace?.schedules, row.scheduleId)}` }))} value={form.orderId} onChange={(orderId) => setForm({ ...form, orderId, lineId: '', counterId: '' })} placeholder="Select order" className={editing ? 'pointer-events-none opacity-70' : ''} /></Field>
        <Field label="Destination line" required><Select options={lineOptions} value={form.lineId} onChange={(lineId) => setForm({ ...form, lineId, counterId: '' })} placeholder="Select destination" className={editing ? 'pointer-events-none opacity-70' : ''} /></Field>
        <Field label="Dispatch quantity" required hint={selectedLine ? `Maximum available for this dispatch: ${outstanding}` : 'Select a destination first'}><input type="number" min="1" max={outstanding || undefined} className={inputClass} value={form.dispatchedQuantity} onChange={(event) => setForm({ ...form, dispatchedQuantity: event.target.value })} /></Field>
        <Field label="Receiving counter" hint="Optional when the order already provides a counter"><Select options={counters} value={form.counterId} onChange={(counterId) => setForm({ ...form, counterId })} placeholder="Use order destination" /></Field>
        <Field label="Vehicle details"><input className={inputClass} value={form.vehicleDetails} onChange={(event) => setForm({ ...form, vehicleDetails: event.target.value })} placeholder="Plate, vehicle, or route" /></Field>
        <Field label="Driver / staff"><input className={inputClass} value={form.driverOrStaff} onChange={(event) => setForm({ ...form, driverOrStaff: event.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label="Remarks"><textarea rows="3" className={inputClass} value={form.remarks} onChange={(event) => setForm({ ...form, remarks: event.target.value })} /></Field></div>
        <div className="sm:col-span-2"><ImageUpload label="Optional dispatch proof" folder="catering/dispatch-proofs" onSuccess={onProofSuccess} />{form.proofUrl && <a href={form.proofUrl} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-emerald-600"><ExternalLink size={13} /> Proof uploaded</a>}</div>
      </div>
    </Modal>
  </>;
}
