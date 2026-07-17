import { useMemo, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, History, Upload, UserPlus, Users } from 'lucide-react';
import { bulkAssignStaffToWorkSite } from '../../../features/catering/cateringSlice';
import { downloadText, parseStaffCSV } from '../../../features/catering/cateringData';
import { useToast } from '../../../context/ToastContext';
import { Modal, PageHeader, panelClass, primaryButton, SearchToolbar, secondaryButton, Select, StatusBadge, Table } from '../../apm/catering/components/CateringUI';
import useCompanyCatering from './useCompanyCatering';

const staffLabel = (staff) => staff ? `${staff.name}${staff.employeeId ? ` · ${staff.employeeId}` : ''}` : 'Unknown staff';

export default function CompanyWorkSiteStaff() {
  const { workSiteId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const toast = useToast();
  const fileRef = useRef(null);
  const { catering, companyId, staff, workSites, staffLoading } = useCompanyCatering();
  const site = workSites.find((item) => item.id === workSiteId);
  const [tab, setTab] = useState('assign');
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('');
  const [grade, setGrade] = useState('');
  const [selected, setSelected] = useState([]);
  const [preview, setPreview] = useState(null);
  const currentByStaff = useMemo(() => new Map(catering.staffWorkSiteAssignments.filter((item) => item.companyId === companyId && item.status === 1).map((item) => [item.staffId, item])), [catering.staffWorkSiteAssignments, companyId]);
  const filteredStaff = useMemo(() => staff.filter((item) => (!query || `${item.name} ${item.employeeId} ${item.email}`.toLowerCase().includes(query.toLowerCase())) && (!department || item.department === department) && (!grade || item.grade === grade)), [department, grade, query, staff]);
  const siteHistory = catering.staffWorkSiteAssignments.filter((item) => item.companyId === companyId && item.workSiteId === workSiteId).sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)));
  if (!site) return <div className={`${panelClass} p-12 text-center`}><h1 className="text-xl font-bold text-gray-900 dark:text-white">Work site not found</h1><button className={`${secondaryButton} mt-4`} onClick={() => navigate('/company/apm/catering/work-sites')}>Back to work sites</button></div>;
  const toggle = (id) => setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  const assign = () => { if (!selected.length) return toast.warning('Select at least one staff member'); dispatch(bulkAssignStaffToWorkSite({ companyId, workSiteId, staffIds: selected })); const same = selected.filter((id) => currentByStaff.get(id)?.workSiteId === workSiteId).length; toast.success(`${selected.length - same} staff assigned${same ? `; ${same} already at this site` : ''}`); setSelected([]); };
  const template = () => downloadText('work-site-staff-template.csv', 'employee_id,email\nAR-2041,m.imran@aramco.demo\n', 'text/csv;charset=utf-8');
  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseStaffCSV(String(reader.result || ''));
      const matched = [];
      const unmatched = [];
      parsed.forEach((row) => {
        const employeeId = row.employee_id || row.employeeid || row.staff_id || '';
        const found = staff.find((item) => (employeeId && String(item.employeeId).toLowerCase() === employeeId.toLowerCase()) || (row.email && item.email?.toLowerCase() === row.email.toLowerCase()));
        if (found && !matched.some((item) => item.id === found.id)) matched.push(found);
        else unmatched.push(row);
      });
      setPreview({ matched, unmatched, filename: file.name });
    };
    reader.readAsText(file);
  };
  const historyColumns = [{ key: 'staffId', label: 'Staff', render: (row) => staffLabel(staff.find((item) => item.id === row.staffId)) }, { key: 'startedAt', label: 'Started', render: (row) => new Date(row.startedAt).toLocaleDateString() }, { key: 'endedAt', label: 'Ended', render: (row) => row.endedAt ? new Date(row.endedAt).toLocaleDateString() : '—' }, { key: 'status', label: 'Status', render: (row) => <StatusBadge value={row.status === 1 ? 'Active' : 'Ended'} /> }];
  return <>
    <button onClick={() => navigate('/company/apm/catering/work-sites')} className="mb-4 inline-flex items-center gap-2 text-xs font-bold text-gray-500 hover:text-violet-600 print:hidden"><ArrowLeft size={14} /> Back to work sites</button>
    <PageHeader title={`${site.name} Staff`} description={`${site.code} · Assign staff in bulk while retaining their complete work-site history.`} icon={Users} actions={<><button onClick={template} className={secondaryButton}><Download size={15} /> CSV Template</button><button onClick={() => fileRef.current?.click()} className={secondaryButton}><Upload size={15} /> Import CSV</button><input ref={fileRef} type="file" accept=".csv,text/csv" className="hidden" onChange={(event) => handleFile(event.target.files?.[0])} /><button onClick={assign} className={primaryButton}><UserPlus size={15} /> Assign Selected ({selected.length})</button></>} />
    <div className={`${panelClass} mb-4 grid gap-4 p-4 sm:grid-cols-3`}><div><p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">MAWREF Camp</p><p className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-100">{catering.masters.camps.find((item) => item.id === site.campId)?.name || '—'}</p></div><div><p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Location / Contact</p><p className="mt-1 text-sm font-semibold text-gray-800 dark:text-gray-100">{site.location}</p><p className="text-[10px] text-gray-400">{site.contactPerson || 'No contact person'}</p></div><div><p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Client Admin Counters</p><div className="mt-1 flex flex-wrap gap-1">{catering.counters.filter((item) => item.workSiteId === site.id).map((counter) => <StatusBadge key={counter.id} value={counter.name} />)}{!catering.counters.some((item) => item.workSiteId === site.id) && <span className="text-xs text-amber-600">No serving counter assigned</span>}</div></div></div>
    <div className="mb-4 flex gap-2 print:hidden"><button onClick={() => setTab('assign')} className={`rounded-xl px-4 py-2 text-xs font-bold ${tab === 'assign' ? 'bg-violet-600 text-white' : 'border border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}>Staff Selection</button><button onClick={() => setTab('history')} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold ${tab === 'history' ? 'bg-violet-600 text-white' : 'border border-gray-200 bg-white text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}><History size={13} /> Assignment History ({siteHistory.length})</button></div>
    {tab === 'assign' ? <><div className={`${panelClass} mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 print:hidden`}><div className="lg:col-span-2"><SearchToolbar query={query} setQuery={setQuery} /></div><Select options={[...new Set(staff.map((item) => item.department).filter(Boolean))].map((name) => ({ id: name, name }))} value={department} onChange={setDepartment} placeholder="All departments" /><Select options={[...new Set(staff.map((item) => item.grade).filter(Boolean))].map((name) => ({ id: name, name }))} value={grade} onChange={setGrade} placeholder="All grades" /></div><Table rows={filteredStaff} empty={staffLoading ? 'Loading company staff…' : 'No company staff found'} columns={[{ key: 'select', label: '', render: (row) => <input type="checkbox" checked={selected.includes(row.id)} onChange={() => toggle(row.id)} className="rounded text-violet-600" /> }, { key: 'name', label: 'Staff', render: (row) => <div><p className="font-bold text-gray-900 dark:text-white">{row.name}</p><p className="text-[10px] text-gray-400">{row.employeeId || 'No employee ID'} · {row.email}</p></div> }, { key: 'department', label: 'Department' }, { key: 'grade', label: 'Grade' }, { key: 'room', label: 'Room' }, { key: 'nationality', label: 'Nationality' }, { key: 'current', label: 'Current Work Site', render: (row) => { const assignment = currentByStaff.get(row.id); const currentSite = workSites.find((item) => item.id === assignment?.workSiteId); return assignment ? <StatusBadge value={currentSite?.id === workSiteId ? 'Assigned Here' : currentSite?.name || 'Another Site'} /> : <span className="text-xs text-gray-400">Unassigned</span>; } }]} /></> : <Table rows={siteHistory} columns={historyColumns} />}
    <Modal open={Boolean(preview)} title="CSV Import Preview" description={preview?.filename} onClose={() => setPreview(null)} footer={<><button onClick={() => setPreview(null)} className={secondaryButton}>Cancel</button><button disabled={!preview?.matched.length} onClick={() => { setSelected(preview.matched.map((item) => item.id)); setPreview(null); toast.success(`${preview.matched.length} matched staff selected`); }} className={primaryButton}>Select Matched Staff</button></>}><div className="grid grid-cols-2 gap-3"><div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10"><p className="text-2xl font-black text-emerald-700 dark:text-emerald-300">{preview?.matched.length || 0}</p><p className="text-xs font-bold text-emerald-600">Matched staff</p></div><div className="rounded-xl bg-rose-50 p-4 dark:bg-rose-500/10"><p className="text-2xl font-black text-rose-700 dark:text-rose-300">{preview?.unmatched.length || 0}</p><p className="text-xs font-bold text-rose-600">Unmatched rows</p></div></div>{preview?.matched.length > 0 && <div className="mt-4"><p className="mb-2 text-xs font-bold uppercase text-gray-400">Matched</p><div className="max-h-44 space-y-1 overflow-y-auto">{preview.matched.map((item) => <div key={item.id} className="rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700 dark:bg-gray-900 dark:text-gray-200">{staffLabel(item)}</div>)}</div></div>}{preview?.unmatched.length > 0 && <p className="mt-4 text-xs text-rose-500">Unmatched rows are ignored. Verify employee_id or email against the Company Tenants list.</p>}</Modal>
  </>;
}
