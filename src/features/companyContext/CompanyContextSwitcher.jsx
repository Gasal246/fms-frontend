import { useState } from 'react';
import { Building2, Check, ChevronDown } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useGetCompanyMembershipsQuery, useSwitchCompanyContextMutation } from './companyContextApi';
import { useToast } from '../../context/ToastContext';

export default function CompanyContextSwitcher({ compact = false }) {
  const role = useSelector((state) => state.auth.selectedRole?.role_slug);
  const [open, setOpen] = useState(false);
  const { data = [] } = useGetCompanyMembershipsQuery(undefined, { skip: role !== 'ROLE_COMPANY' });
  const [switchContext, { isLoading }] = useSwitchCompanyContextMutation();
  const toast = useToast();
  if (role !== 'ROLE_COMPANY') return null;
  const currentId = localStorage.getItem('selected_company_membership');
  const active = data.filter((item) => item.status === 'Active');
  const current = active.find((item) => item.selected) || active.find((item) => item.id === currentId) || active[0];
  const choose = async (membership) => {
    if (membership.id === current?.id) return setOpen(false);
    if (localStorage.getItem('active_allocation_job')) return toast.error('Finish or cancel the active bulk allocation before switching Client Admin.');
    if (!window.confirm(`Switch to ${membership.client.name}? Current page data will reload.`)) return;
    try {
      await switchContext(membership.id).unwrap();
      localStorage.setItem('selected_company_membership', membership.id);
      const path = window.location.pathname;
      const safePath = path.replace(/\/company\/apm\/catering\/work-sites\/[a-f\d]{24}\/staffs$/i, '/company/apm/catering/work-sites')
        .replace(/\/client\/(rooms|tenants|contracts)\/[a-f\d]{24}.*$/i, '/client/$1')
        .replace(/\/client\/companies\/[a-f\d]{24}.*$/i, '/client/companies');
      window.location.assign(safePath);
    } catch (error) { toast.error(error?.data?.message || error.message || 'Unable to switch Client Admin'); }
  };
  return <div className="relative">
    <button onClick={() => setOpen(!open)} disabled={isLoading} className={`flex items-center gap-2 rounded-xl border border-gray-200 bg-white text-left dark:border-gray-700 dark:bg-gray-800 ${compact ? 'px-2.5 py-1.5' : 'px-3 py-2'}`}><Building2 size={15} className="text-violet-500" /><span className="max-w-40 truncate text-xs font-bold text-gray-700 dark:text-gray-200">{current?.client.name || 'Select Client Admin'}</span><ChevronDown size={13} className="text-gray-400" /></button>
    {open && <div className="absolute right-0 top-full z-50 mt-2 min-w-64 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl dark:border-gray-700 dark:bg-gray-800">{active.map((item) => <button key={item.id} onClick={() => choose(item)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left hover:bg-gray-50 dark:hover:bg-gray-700"><span className="flex-1"><span className="block text-xs font-bold text-gray-800 dark:text-gray-100">{item.client.name}</span><span className="text-[10px] text-gray-400">{item.client.city || 'Client Admin'}</span></span>{item.id === current?.id && <Check size={14} className="text-emerald-500" />}</button>)}</div>}
  </div>;
}
