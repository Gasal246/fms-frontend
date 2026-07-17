import { useMemo, useState } from 'react';
import { useDispatch } from 'react-redux';
import { BriefcaseBusiness, MapPin, Plus, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { patchCateringRecord, removeCateringRecord, upsertCompanyWorkSite } from '../../../features/catering/cateringSlice';
import { canDeleteRecord, validateCompanyWorkSite } from '../../../features/catering/cateringData';
import { useToast } from '../../../context/ToastContext';
import { Field, inputClass, Modal, PageHeader, primaryButton, SearchToolbar, secondaryButton, Select, StatusBadge, Table } from '../../apm/catering/components/CateringUI';
import useCompanyCatering from './useCompanyCatering';

export default function CompanyWorkSites() {
  const { catering, companyId, workSites } = useCompanyCatering();
  const dispatch = useDispatch();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const blank = { companyId, campId: '', name: '', code: `WS-${String(workSites.length + 1).padStart(3, '0')}`, location: '', contactPerson: '', status: 'Active' };
  const [form, setForm] = useState(blank);
  const rows = useMemo(() => workSites.filter((site) => JSON.stringify(site).toLowerCase().includes(query.toLowerCase())), [query, workSites]);
  const openForm = (site = null) => { setEditing(site); setForm(site ? structuredClone(site) : { ...blank, companyId }); setOpen(true); };
  const save = () => { const error = validateCompanyWorkSite(catering, form); if (error) return toast.error(error); dispatch(upsertCompanyWorkSite({ ...form, companyId })); toast.success(`Work site ${editing ? 'updated' : 'created'}`); setOpen(false); };
  const nameOf = (rowsToFind, id) => rowsToFind.find((row) => row.id === id)?.name || '—';
  const columns = [{ key: 'name', label: 'Work Site', render: (row) => <div><p className="font-bold text-gray-900 dark:text-white">{row.name}</p><p className="text-[10px] text-gray-400">{row.code}</p></div> }, { key: 'campId', label: 'Camp Reference', render: (row) => nameOf(catering.masters.camps, row.campId) }, { key: 'location', label: 'Location' }, { key: 'contactPerson', label: 'Contact Person' }, { key: 'staff', label: 'Active Staff', render: (row) => catering.staffWorkSiteAssignments.filter((item) => item.workSiteId === row.id && item.status === 1).length }, { key: 'counters', label: 'Counters', render: (row) => catering.counters.filter((item) => item.workSiteId === row.id).length }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status} /> }];
  return <>
    <PageHeader title="Work Sites" description="Create company working sites, reference their MAWREF camp, and manage workforce assignments." icon={BriefcaseBusiness} actions={<button onClick={() => openForm()} className={primaryButton}><Plus size={16} /> Add Work Site</button>} />
    <SearchToolbar query={query} setQuery={setQuery} />
    <Table rows={rows} columns={columns} actions={(row) => <div className="flex justify-end gap-1"><Link to={`/company/apm/catering/work-sites/${row.id}/staffs`} className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10"><Users size={13} /> Staff</Link><button onClick={() => openForm(row)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-500/10">Edit</button><button onClick={() => dispatch(patchCateringRecord({ entity: 'workSites', id: row.id, changes: { status: row.status === 'Active' ? 'Inactive' : 'Active' }, message: 'Work-site status updated' }))} className="rounded-lg px-3 py-1.5 text-xs font-bold text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10">{row.status === 'Active' ? 'Deactivate' : 'Activate'}</button><button onClick={() => setDeleting(row)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10">Delete</button></div>} />
    <Modal open={open} title={`${editing ? 'Edit' : 'Add'} Work Site`} onClose={() => setOpen(false)} footer={<><button onClick={() => setOpen(false)} className={secondaryButton}>Cancel</button><button onClick={save} className={primaryButton}>Save Work Site</button></>}><div className="grid gap-4 sm:grid-cols-2"><Field label="Work-site name" required><input className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field><Field label="Work-site code" required><input className={inputClass} value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} /></Field><Field label="MAWREF camp reference" required><Select options={catering.masters.camps} value={form.campId} onChange={(campId) => setForm({ ...form, campId })} /></Field><Field label="Contact person"><input className={inputClass} value={form.contactPerson} onChange={(event) => setForm({ ...form, contactPerson: event.target.value })} /></Field><div className="sm:col-span-2"><Field label="Location" required><textarea rows="3" className={inputClass} value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} /></Field></div><Field label="Status"><Select options={['Active', 'Inactive'].map((name) => ({ id: name, name }))} value={form.status} onChange={(status) => setForm({ ...form, status })} /></Field></div></Modal>
    <Modal open={Boolean(deleting)} title="Delete work site?" description="Sites referenced by counters, assignments, or Catering records cannot be deleted." onClose={() => setDeleting(null)} footer={<><button onClick={() => setDeleting(null)} className={secondaryButton}>Cancel</button><button onClick={() => { const verdict = canDeleteRecord(catering, 'workSites', deleting.id); if (!verdict.allowed) { toast.error(verdict.reason); setDeleting(null); return; } dispatch(removeCateringRecord({ entity: 'workSites', id: deleting.id })); toast.success('Work site deleted'); setDeleting(null); }} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white">Delete</button></>}><div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-900"><MapPin size={18} className="mt-0.5 text-rose-500" /><div><p className="font-bold text-gray-900 dark:text-white">{deleting?.name}</p><p className="text-xs text-gray-400">{deleting?.location}</p></div></div></Modal>
  </>;
}
