import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Download, MoreHorizontal, Plus, Printer, Search, X } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { clearCateringFeedback, removeCateringRecord, upsertCateringRecord } from '../../../../features/catering/cateringSlice';
import { downloadText, toCSV, validateRecord } from '../../../../features/catering/cateringData';
import { useToast } from '../../../../context/ToastContext';

export const panelClass = 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-2xl shadow-sm';
export const inputClass = 'w-full rounded-xl border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-sm text-gray-800 dark:text-gray-100 focus:border-violet-400 focus:ring-violet-400';
export const primaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors';
export const secondaryButton = 'inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3.5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors';

export function StatusBadge({ value }) {
  const tone = /active|healthy|approved|completed|received|collected|registered|activated|synced|connected/i.test(value)
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/20'
    : /blocked|offline|failed|rejected|expired|issue/i.test(value)
      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/20'
      : /pending|warning|maintenance|preparing|ready|generated|draft/i.test(value)
        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/20'
        : 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/20';
  return <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold ${tone}`}>{value || '—'}</span>;
}

export function PageHeader({ title, description, icon: Icon, actions, eyebrow = 'Catering Management' }) {
  return (
    <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex items-start gap-3">
        {Icon && <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400"><Icon size={21} /></div>}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-violet-500">{eyebrow}</p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white md:text-3xl">{title}</h1>
          {description && <p className="mt-1 max-w-3xl text-sm text-gray-500 dark:text-gray-400">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 print:hidden">{actions}</div>}
    </div>
  );
}

export function MetricCard({ label, value, icon: Icon, detail, tone = 'violet' }) {
  const tones = {
    violet: 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
    sky: 'bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-400',
  };
  return (
    <div className={`${panelClass} min-w-0 p-4`}>
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-xs font-semibold text-gray-500 dark:text-gray-400">{label}</p>
        {Icon && <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={16} /></span>}
      </div>
      <p className="mt-3 text-2xl font-black tabular-nums text-gray-900 dark:text-white">{value}</p>
      {detail && <p className="mt-1 truncate text-[11px] text-gray-400">{detail}</p>}
    </div>
  );
}

export function Modal({ open, title, description, onClose, children, footer, size = 'max-w-2xl' }) {
  useEffect(() => {
    if (!open) return undefined;
    const handler = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 cursor-default" onClick={onClose} aria-label="Close dialog" />
      <div className={`relative flex max-h-[90vh] w-full ${size} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-gray-800`}>
        <div className="flex items-start justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-700">
          <div><h2 className="text-lg font-bold text-gray-900 dark:text-white">{title}</h2>{description && <p className="mt-0.5 text-xs text-gray-500">{description}</p>}</div>
          <button onClick={onClose} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700" aria-label="Close"><X size={18} /></button>
        </div>
        <div className="custom-scrollbar overflow-y-auto p-5">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-gray-100 px-5 py-4 dark:border-gray-700">{footer}</div>}
      </div>
    </div>
  );
}

export function Field({ label, required, hint, children }) {
  return <label className="block text-sm font-semibold text-gray-700 dark:text-gray-200"><span>{label}{required && <span className="text-rose-500"> *</span>}</span><div className="mt-1.5">{children}</div>{hint && <span className="mt-1 block text-[11px] font-normal text-gray-400">{hint}</span>}</label>;
}

export function MultiSelect({ options, value = [], onChange, labelKey = 'name' }) {
  const toggle = (id) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  return <div className="grid max-h-36 gap-1 overflow-y-auto rounded-xl border border-gray-200 p-2 dark:border-gray-700">{options.map((option) => <label key={option.id} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-gray-700 hover:bg-gray-50 dark:text-gray-200 dark:hover:bg-gray-700"><input type="checkbox" checked={value.includes(option.id)} onChange={() => toggle(option.id)} className="rounded border-gray-300 text-violet-600 focus:ring-violet-500" />{option[labelKey]}</label>)}</div>;
}

export function Table({ columns, rows, rowKey = 'id', actions, empty = 'No records found' }) {
  return (
    <div className={`${panelClass} overflow-hidden`}>
      <div className="custom-scrollbar overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50/80 text-[11px] uppercase tracking-wider text-gray-500 dark:border-gray-700 dark:bg-gray-900/40 dark:text-gray-400"><tr>{columns.map((column) => <th key={column.key || column.label} className="px-4 py-3 font-bold">{column.label}</th>)}{actions && <th className="px-4 py-3 text-right font-bold">Actions</th>}</tr></thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700/60">
            {rows.map((row) => <tr key={row[rowKey]} className="text-gray-700 hover:bg-gray-50/60 dark:text-gray-200 dark:hover:bg-gray-700/20">{columns.map((column) => <td key={column.key || column.label} className="max-w-xs px-4 py-3.5 align-middle">{column.render ? column.render(row) : row[column.key] ?? '—'}</td>)}{actions && <td className="px-4 py-3 text-right">{actions(row)}</td>}</tr>)}
          </tbody>
        </table>
      </div>
      {!rows.length && <div className="px-6 py-16 text-center"><p className="font-semibold text-gray-700 dark:text-gray-200">{empty}</p><p className="mt-1 text-xs text-gray-400">Try adjusting the filters or add a new record.</p></div>}
    </div>
  );
}

export function SearchToolbar({ query, setQuery, children }) {
  return <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden"><div className="relative w-full sm:max-w-xs"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search records…" className={`${inputClass} pl-9`} /></div><div className="flex flex-wrap gap-2">{children}</div></div>;
}

export function ExportButtons({ rows, columns, filename = 'catering-report' }) {
  const toast = useToast();
  const download = () => { downloadText(`${filename}.csv`, toCSV(rows, columns), 'text/csv;charset=utf-8'); toast.success('CSV export downloaded'); };
  return <><button onClick={download} className={secondaryButton}><Download size={16} /> Export CSV</button><button onClick={() => window.print()} className={secondaryButton}><Printer size={16} /> Print / PDF</button></>;
}

export function RecordsPage({ title, description, icon, entity, columns, formFields, createDefaults = {}, filename, headerActions, rowFilter = () => true, rowActions }) {
  const dispatch = useDispatch();
  const toast = useToast();
  const rows = useSelector((state) => state.catering[entity] || []);
  const cateringState = useSelector((state) => state.catering);
  const feedback = useSelector((state) => ({ error: state.catering.lastError, action: state.catering.lastAction }));
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(createDefaults);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const filtered = useMemo(() => rows.filter(rowFilter).filter((row) => JSON.stringify(row).toLowerCase().includes(query.toLowerCase())), [rows, query, rowFilter]);
  const openForm = (row = null) => { setEditing(row); setForm(row ? structuredClone(row) : structuredClone(createDefaults)); setFormOpen(true); };
  const save = () => {
    const error = validateRecord(cateringState, entity, form);
    if (error) { toast.error(error); return; }
    dispatch(upsertCateringRecord({ entity, record: form }));
    setFormOpen(false);
  };
  useEffect(() => {
    if (feedback.error) toast.error(feedback.error);
    else if (feedback.action) toast.success(feedback.action);
    if (feedback.error || feedback.action) dispatch(clearCateringFeedback());
  }, [dispatch, feedback.error, feedback.action, toast]);
  const exportColumns = columns.map((column) => ({ label: column.label, value: column.exportValue || column.key }));
  return <>
    <PageHeader title={title} description={description} icon={icon} actions={<>{headerActions}<ExportButtons rows={filtered} columns={exportColumns} filename={filename || entity} /><button onClick={() => openForm()} className={primaryButton}><Plus size={16} /> Add New</button></>} />
    <SearchToolbar query={query} setQuery={setQuery} />
    <Table columns={columns} rows={filtered} actions={(row) => <div className="flex justify-end gap-1">{rowActions?.(row)}<button onClick={() => openForm(row)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-500/10">Edit</button><button onClick={() => setConfirmDelete(row)} className="rounded-lg px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10">Delete</button></div>} />
    <Modal open={formOpen} title={`${editing?.id ? 'Edit' : 'Add'} ${title.replace(/ Management| Setup/, '').replace(/s$/, '')}`} onClose={() => setFormOpen(false)} footer={<><button onClick={() => setFormOpen(false)} className={secondaryButton}>Cancel</button><button onClick={save} className={primaryButton}>Save</button></>}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{formFields({ form, setForm })}</div>
    </Modal>
    <Modal open={Boolean(confirmDelete)} title="Delete record?" description="This action is blocked automatically when the record is already in use." onClose={() => setConfirmDelete(null)} footer={<><button onClick={() => setConfirmDelete(null)} className={secondaryButton}>Cancel</button><button onClick={() => { dispatch(removeCateringRecord({ entity, id: confirmDelete.id })); setConfirmDelete(null); }} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white">Delete</button></>}><p className="text-sm text-gray-600 dark:text-gray-300">You are about to delete <strong>{confirmDelete?.name || confirmDelete?.code || confirmDelete?.machineId}</strong>.</p></Modal>
  </>;
}

export function Select({ options, value, onChange, placeholder = 'Select…', valueKey = 'id', labelKey = 'name', className = '' }) {
  return <div className="relative"><select value={value || ''} onChange={(e) => onChange(e.target.value)} className={`${inputClass} appearance-none pr-9 ${className}`}><option value="">{placeholder}</option>{options.map((option) => <option key={option[valueKey]} value={option[valueKey]}>{option[labelKey]}</option>)}</select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} /></div>;
}

export function ActionsMenu({ children }) {
  const [open, setOpen] = useState(false);
  return <div className="relative inline-block"><button onClick={() => setOpen(!open)} className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"><MoreHorizontal size={17} /></button>{open && <div onClick={() => setOpen(false)} className="absolute right-0 z-20 mt-1 min-w-40 rounded-xl border border-gray-200 bg-white p-1 shadow-xl dark:border-gray-700 dark:bg-gray-800">{children}</div>}</div>;
}
