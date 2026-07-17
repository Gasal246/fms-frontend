import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Building2, Download, History, ShieldAlert, Users } from 'lucide-react';
import { makeId, validateRecord } from '../../../features/catering/cateringData';
import { patchCateringRecord, upsertCateringRecord } from '../../../features/catering/cateringSlice';
import { useToast } from '../../../context/ToastContext';
import { ExportButtons, Field, inputClass, Modal, MultiSelect, PageHeader, panelClass, primaryButton, SearchToolbar, secondaryButton, Select, StatusBadge, Table } from './components/CateringUI';

const nameOf = (rows, id) => rows.find((row) => row.id === id)?.name || '—';

export function TenantAllocationsPage() {
  const state = useSelector((root) => root.catering);
  const dispatch = useDispatch();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState({ campId: '', zoneId: '', grade: '', nationality: '', status: 'Active' });
  const [showCompanyTenants, setShowCompanyTenants] = useState(false);
  const [selected, setSelected] = useState([]);
  const [allocateOpen, setAllocateOpen] = useState(false);
  const [historyTenant, setHistoryTenant] = useState(null);
  const [form, setForm] = useState({ campId: '', diningAreaId: '', scheduleIds: [], categoryId: '', grade: 'General', collectionLimit: 1, preorderEnabled: false, effectiveFrom: new Date().toISOString().slice(0, 10), effectiveTo: '', status: 'Active', override: false });
  const tenants = useMemo(() => state.masters.tenants.filter((tenant) => (showCompanyTenants || !tenant.companyId) && (!query || tenant.name.toLowerCase().includes(query.toLowerCase())) && (!filters.campId || tenant.campId === filters.campId) && (!filters.zoneId || tenant.zoneId === filters.zoneId) && (!filters.grade || tenant.grade === filters.grade) && (!filters.nationality || tenant.nationality === filters.nationality) && (!filters.status || tenant.status === filters.status)), [state.masters.tenants, filters, query, showCompanyTenants]);
  const allocationFor = (tenantId) => state.tenantAllocations.find((row) => row.tenantId === tenantId && row.status === 'Active');
  const toggle = (id) => setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  const startAllocation = () => { if (!selected.length) return toast.warning('Select at least one tenant'); const first = state.masters.tenants.find((t) => t.id === selected[0]); setForm({ ...form, campId: first?.campId || '', grade: first?.grade || 'General', override: selected.some((id) => Boolean(state.masters.tenants.find((t) => t.id === id)?.companyId)) }); setAllocateOpen(true); };
  const saveAllocation = () => {
    if (!form.diningAreaId || !form.scheduleIds.length || !form.categoryId || !form.effectiveFrom) return toast.error('Dining area, schedules, category, and effective date are required');
    let created = 0;
    for (const tenantId of selected) {
      const tenant = state.masters.tenants.find((t) => t.id === tenantId);
      const record = { ...form, id: makeId('alloc'), tenantId, campId: tenant?.campId || form.campId, grade: tenant?.grade || form.grade };
      const error = validateRecord(state, 'tenantAllocations', record);
      if (error) { toast.error(`${tenant?.name}: ${error}`); continue; }
      dispatch(upsertCateringRecord({ entity: 'tenantAllocations', record }));
      created += 1;
    }
    if (created) toast.success(`${created} tenant allocation${created > 1 ? 's' : ''} created`);
    setSelected([]); setAllocateOpen(false);
  };
  const columns = [
    { key: 'select', label: '', render: (r) => <input type="checkbox" checked={selected.includes(r.id)} onChange={() => toggle(r.id)} className="rounded text-violet-600" /> },
    { key: 'name', label: 'Tenant', render: (r) => <div><p className="font-bold text-gray-900 dark:text-white">{r.name}</p><p className="text-[10px] text-gray-400">{r.room || 'No room'} · {r.nationality}</p></div> },
    { key: 'campId', label: 'Camp / Zone', render: (r) => <div><p>{nameOf(state.masters.camps, r.campId)}</p><p className="text-[10px] text-gray-400">{nameOf(state.masters.zones, r.zoneId)}</p></div> },
    { key: 'grade', label: 'Grade' },
    { key: 'companyId', label: 'Company', render: (r) => r.companyId ? nameOf(state.masters.companies, r.companyId) : <span className="text-gray-400">Direct tenant</span> },
    { key: 'allocation', label: 'Catering', render: (r) => { const a = allocationFor(r.id); return a ? <div><StatusBadge value={a.status} /><p className="mt-1 text-[10px] text-gray-400">{a.scheduleIds.length} schedules · limit {a.collectionLimit}</p></div> : <StatusBadge value="Not allocated" />; } },
  ];
  return <>
    <PageHeader title="Tenant Catering Allocations" description="Bulk-assign schedules and collection entitlements to direct tenants, with auditable Client Admin override for company tenants." icon={Users} actions={<><button onClick={() => setShowCompanyTenants(!showCompanyTenants)} className={secondaryButton}><ShieldAlert size={15} /> {showCompanyTenants ? 'Hide' : 'Allow'} company override</button><button onClick={startAllocation} className={primaryButton}>Allocate selected ({selected.length})</button></>} />
    {showCompanyTenants && <div className="mb-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200"><ShieldAlert className="mt-0.5 shrink-0" size={17} /><div><p className="font-bold">Client Admin override enabled</p><p className="mt-0.5 text-xs opacity-80">Company-controlled tenants are visible. New allocations will be marked as overrides.</p></div></div>}
    <div className={`${panelClass} mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6 print:hidden`}><div className="lg:col-span-2"><SearchToolbar query={query} setQuery={setQuery} /></div><Select options={state.masters.camps} value={filters.campId} onChange={(campId) => setFilters({ ...filters, campId, zoneId: '' })} placeholder="All camps" /><Select options={state.masters.zones.filter((z) => !filters.campId || z.campId === filters.campId)} value={filters.zoneId} onChange={(zoneId) => setFilters({ ...filters, zoneId })} placeholder="All zones" /><Select options={[...new Set(state.masters.tenants.map((t) => t.grade))].map((name) => ({ id: name, name }))} value={filters.grade} onChange={(grade) => setFilters({ ...filters, grade })} placeholder="All grades" /><Select options={[...new Set(state.masters.tenants.map((t) => t.nationality).filter(Boolean))].map((name) => ({ id: name, name }))} value={filters.nationality} onChange={(nationality) => setFilters({ ...filters, nationality })} placeholder="All nationalities" /></div>
    <Table columns={columns} rows={tenants} actions={(row) => <button onClick={() => setHistoryTenant(row)} className="rounded-lg p-2 text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-500/10" title="Collection history"><History size={16} /></button>} />
    <Modal open={allocateOpen} title={`Allocate catering to ${selected.length} tenant${selected.length > 1 ? 's' : ''}`} description={form.override ? 'This batch includes company tenants and will be recorded as a Client Admin override.' : 'The same serving rules will be applied to every selected tenant.'} onClose={() => setAllocateOpen(false)} footer={<><button onClick={() => setAllocateOpen(false)} className={secondaryButton}>Cancel</button><button onClick={saveAllocation} className={primaryButton}>Create allocations</button></>}><div className="grid gap-4 sm:grid-cols-2"><Field label="Camp"><Select options={state.masters.camps} value={form.campId} onChange={(campId) => setForm({ ...form, campId, diningAreaId: '' })} /></Field><Field label="Dining area" required><Select options={state.diningAreas.filter((r) => !form.campId || r.campId === form.campId)} value={form.diningAreaId} onChange={(diningAreaId) => setForm({ ...form, diningAreaId })} /></Field><Field label="Allowed schedules" required><MultiSelect options={state.schedules} value={form.scheduleIds} onChange={(scheduleIds) => setForm({ ...form, scheduleIds })} /></Field><Field label="Category" required><Select options={state.categories} value={form.categoryId} onChange={(categoryId) => setForm({ ...form, categoryId })} /></Field><Field label="Collection limit / schedule"><input type="number" min="1" className={inputClass} value={form.collectionLimit} onChange={(e) => setForm({ ...form, collectionLimit: Number(e.target.value) })} /></Field><Field label="Preorder"><label className="flex h-[42px] items-center gap-2 rounded-xl border border-gray-200 px-3 text-xs dark:border-gray-700"><input type="checkbox" checked={form.preorderEnabled} onChange={(e) => setForm({ ...form, preorderEnabled: e.target.checked })} /> Enable preorder</label></Field><Field label="Effective from" required><input type="date" className={inputClass} value={form.effectiveFrom} onChange={(e) => setForm({ ...form, effectiveFrom: e.target.value })} /></Field><Field label="Effective to"><input type="date" className={inputClass} value={form.effectiveTo} onChange={(e) => setForm({ ...form, effectiveTo: e.target.value })} /></Field></div></Modal>
    <Modal open={Boolean(historyTenant)} title={`${historyTenant?.name || ''} collection history`} onClose={() => setHistoryTenant(null)}><Table rows={state.servingLogs.filter((r) => r.tenantId === historyTenant?.id)} columns={[{ key: 'date', label: 'Date' }, { key: 'scheduleId', label: 'Schedule', render: (r) => nameOf(state.schedules, r.scheduleId) }, { key: 'categoryId', label: 'Category', render: (r) => nameOf(state.categories, r.categoryId) }, { key: 'servedAt', label: 'Collected at', render: (r) => new Date(r.servedAt).toLocaleString() }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }]} /></Modal>
  </>;
}

export function CompanyAllocationsPage() {
  const state = useSelector((root) => root.catering);
  const dispatch = useDispatch();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [override, setOverride] = useState(null);
  const [overrideValue, setOverrideValue] = useState('');
  const rows = state.companyAllocations.filter((row) => JSON.stringify(row).toLowerCase().includes(query.toLowerCase()) || nameOf(state.masters.companies, row.companyId).toLowerCase().includes(query.toLowerCase()));
  const columns = [{ key: 'companyId', label: 'Company', exportValue: (r) => nameOf(state.masters.companies, r.companyId), render: (r) => <div><p className="font-bold text-gray-900 dark:text-white">{nameOf(state.masters.companies, r.companyId)}</p><p className="text-[10px] text-gray-400">{nameOf(state.workSites, r.workSiteId)}</p></div> }, { key: 'staffCount', label: 'Assigned Staff' }, { key: 'collectionLocation', label: 'Collection' }, { key: 'scheduleIds', label: 'Schedules', exportValue: (r) => r.scheduleIds.map((id) => nameOf(state.schedules, id)).join('; '), render: (r) => r.scheduleIds.map((id) => nameOf(state.schedules, id)).join(', ') }, { key: 'preorderCount', label: 'Preorders' }, { key: 'expectedDemand', label: 'Expected Demand' }, { key: 'status', label: 'Status', render: (r) => <StatusBadge value={r.status} /> }];
  return <>
    <PageHeader title="Company Catering Monitor" description="Monitor company-wise staff allocations, working-site demand, collection locations, and preorder commitments." icon={Building2} actions={<ExportButtons rows={rows} columns={columns.map((c) => ({ label: c.label, value: c.exportValue || c.key }))} filename="company-catering-allocations" />} />
    <SearchToolbar query={query} setQuery={setQuery} />
    <Table rows={rows} columns={columns} actions={(row) => <button onClick={() => { setOverride(row); setOverrideValue(row.expectedDemand); }} className="rounded-lg px-3 py-1.5 text-xs font-bold text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-500/10">Override</button>} />
    <Modal open={Boolean(override)} title="Override company demand" description="Client Admin overrides are applied to this demo allocation and should be treated as audited changes." onClose={() => setOverride(null)} footer={<><button onClick={() => setOverride(null)} className={secondaryButton}>Cancel</button><button className={primaryButton} onClick={() => { dispatch(patchCateringRecord({ entity: 'companyAllocations', id: override.id, changes: { expectedDemand: Number(overrideValue), overridden: true } })); toast.success('Company allocation overridden'); setOverride(null); }}>Save override</button></>}><div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200"><strong>{nameOf(state.masters.companies, override?.companyId)}</strong> · {nameOf(state.workSites, override?.workSiteId)}</div><div className="mt-4"><Field label="Expected demand"><input type="number" min="0" className={inputClass} value={overrideValue} onChange={(e) => setOverrideValue(e.target.value)} /></Field></div></Modal>
  </>;
}
