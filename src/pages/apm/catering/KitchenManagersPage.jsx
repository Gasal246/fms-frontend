import { useMemo, useState } from 'react';
import { KeyRound, Plus, ShieldBan, UserCog } from 'lucide-react';
import { useSelector } from 'react-redux';
import {
  useCreateKitchenManagerMutation,
  useDeleteKitchenManagerMutation,
  useResetKitchenManagerPasswordMutation,
  useUpdateKitchenManagerMutation,
} from '../../../features/catering/cateringApi';
import { useToast } from '../../../context/ToastContext';
import {
  Field,
  inputClass,
  Modal,
  MultiSelect,
  PageHeader,
  primaryButton,
  SearchToolbar,
  secondaryButton,
  Select,
  StatusBadge,
  Table,
} from './components/CateringUI';

const emptyManager = { name: '', email: '', phone: '', password: '', kitchenIds: [], status: 'Active' };
const statusOptions = ['Active', 'Blocked'].map((name) => ({ id: name, name }));

const errorMessage = (error) => error?.data?.message || error?.message || 'Kitchen Manager action failed';

export default function KitchenManagersPage() {
  const { kitchens, kitchenManagers } = useSelector((state) => state.catering);
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyManager);
  const [resetting, setResetting] = useState(null);
  const [newPassword, setNewPassword] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [createManager, createState] = useCreateKitchenManagerMutation();
  const [updateManager, updateState] = useUpdateKitchenManagerMutation();
  const [deleteManager, deleteState] = useDeleteKitchenManagerMutation();
  const [resetPassword, resetState] = useResetKitchenManagerPasswordMutation();

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (kitchenManagers || []).filter((row) => !term || [row.name, row.email, row.phone].some((value) => String(value || '').toLowerCase().includes(term)));
  }, [kitchenManagers, query]);

  const openCreate = () => { setEditing(null); setForm({ ...emptyManager }); setFormVisible(true); };
  const openEdit = (row) => { setEditing(row); setForm({ ...row, password: '', kitchenIds: row.kitchenIds || [] }); setFormVisible(true); };
  const closeForm = () => { setEditing(null); setForm({ ...emptyManager }); setFormVisible(false); };

  const save = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.phone.trim() || !form.kitchenIds.length) return toast.error('Name, email, phone, and at least one kitchen are required');
    if (!editing && form.password.length < 8) return toast.error('Password must contain at least 8 characters');
    try {
      if (editing) await updateManager({ id: editing.id, version: editing.version, name: form.name, email: form.email, phone: form.phone, kitchenIds: form.kitchenIds, status: form.status }).unwrap();
      else await createManager(form).unwrap();
      toast.success(`Kitchen Manager ${editing ? 'updated' : 'created'}`);
      closeForm();
    } catch (error) { toast.error(errorMessage(error)); }
  };

  const toggleStatus = async (row) => {
    try {
      await updateManager({ ...row, id: row.id, status: row.status === 'Active' ? 'Blocked' : 'Active', version: row.version }).unwrap();
      toast.success(`Kitchen Manager ${row.status === 'Active' ? 'blocked' : 'activated'}`);
    } catch (error) { toast.error(errorMessage(error)); }
  };

  const confirmReset = async () => {
    if (newPassword.length < 8) return toast.error('Password must contain at least 8 characters');
    try {
      await resetPassword({ id: resetting.id, password: newPassword }).unwrap();
      toast.success('Kitchen Manager password reset'); setResetting(null); setNewPassword('');
    } catch (error) { toast.error(errorMessage(error)); }
  };

  const confirmDelete = async () => {
    try {
      await deleteManager(deleting.id).unwrap(); toast.success('Kitchen Manager removed'); setDeleting(null);
    } catch (error) { toast.error(errorMessage(error)); }
  };

  const kitchenNames = (ids = []) => ids.map((id) => kitchens.find((row) => row.id === id)?.name).filter(Boolean).join(', ') || '—';
  const columns = [
    { key: 'name', label: 'Manager', render: (row) => <div><p className="font-bold text-gray-900 dark:text-white">{row.name}</p><p className="text-[11px] text-gray-400">{row.email} · {row.phone}</p></div> },
    { key: 'kitchenIds', label: 'Assigned Kitchens', render: (row) => kitchenNames(row.kitchenIds) },
    { key: 'updatedAt', label: 'Last Updated', render: (row) => row.updatedAt ? new Date(row.updatedAt).toLocaleString() : '—' },
    { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> },
  ];

  return <>
    <PageHeader title="Kitchen Managers" description="Create secure manager accounts and assign one or more Client Admin kitchens." icon={UserCog} actions={<button onClick={openCreate} className={primaryButton}><Plus size={16} /> Add Manager</button>} />
    <SearchToolbar query={query} setQuery={setQuery} placeholder="Search managers by name, email, or phone" />
    <Table rows={rows} columns={columns} actions={(row) => <div className="flex justify-end gap-1">
      <button onClick={() => openEdit(row)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-500/10">Edit</button>
      <button onClick={() => { setResetting(row); setNewPassword(''); }} className="rounded-lg p-2 text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-500/10" title="Reset password"><KeyRound size={15} /></button>
      <button onClick={() => toggleStatus(row)} className="rounded-lg p-2 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10" title={row.status === 'Active' ? 'Block' : 'Activate'}><ShieldBan size={15} /></button>
      <button onClick={() => setDeleting(row)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10">Remove</button>
    </div>} />

    <Modal open={formVisible} title={`${editing ? 'Edit' : 'Add'} Kitchen Manager`} description="Manager emails are globally unique. Passwords are stored only as secure hashes." onClose={closeForm} footer={<><button className={secondaryButton} onClick={closeForm}>Cancel</button><button className={primaryButton} disabled={createState.isLoading || updateState.isLoading} onClick={save}>Save Manager</button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Manager name" required><input className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field>
        <Field label="Email" required><input type="email" className={inputClass} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></Field>
        <Field label="Phone" required><input className={inputClass} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></Field>
        {!editing && <Field label="Password" required><input type="password" minLength="8" className={inputClass} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></Field>}
        <div className="sm:col-span-2"><Field label="Assigned kitchens" required><MultiSelect options={kitchens.filter((row) => row.status === 'Active')} value={form.kitchenIds} onChange={(kitchenIds) => setForm({ ...form, kitchenIds })} /></Field></div>
        <Field label="Status"><Select options={statusOptions} value={form.status} onChange={(status) => setForm({ ...form, status })} /></Field>
      </div>
    </Modal>

    <Modal open={Boolean(resetting)} title="Reset Kitchen Manager password" description={`Set a new password for ${resetting?.name || 'this manager'}.`} onClose={() => setResetting(null)} footer={<><button className={secondaryButton} onClick={() => setResetting(null)}>Cancel</button><button className={primaryButton} disabled={resetState.isLoading} onClick={confirmReset}>Reset Password</button></>}>
      <Field label="New password" required><input autoComplete="new-password" type="password" minLength="8" className={inputClass} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></Field>
    </Modal>

    <Modal open={Boolean(deleting)} title="Remove Kitchen Manager?" description="The account will be soft-deleted and its existing session will stop working on the next request." onClose={() => setDeleting(null)} footer={<><button className={secondaryButton} onClick={() => setDeleting(null)}>Cancel</button><button disabled={deleteState.isLoading} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50" onClick={confirmDelete}>Remove Account</button></>}>
      <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{deleting?.name}</p>
    </Modal>
  </>;
}
