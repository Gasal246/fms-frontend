import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { BarChart3, ChefHat, ClipboardList, LayoutDashboard, ScrollText, Truck } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useGetKitchenContextQuery, useGetKitchenWorkspaceQuery } from '../../features/catering/cateringApi';
import { resolveKitchenSelection } from '../../features/catering/kitchenPortalData';
import { panelClass, secondaryButton } from '../apm/catering/components/CateringUI';

const STORAGE_KEY = 'apm-catering-active-kitchen';
const KitchenWorkspaceContext = createContext(null);

const links = [
  { to: '/kitchen/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/kitchen/orders', label: 'Orders', icon: ClipboardList },
  { to: '/kitchen/preparation-sheet', label: 'Chef Sheet', icon: ScrollText },
  { to: '/kitchen/dispatches', label: 'Dispatches', icon: Truck },
  { to: '/kitchen/reports', label: 'Reports', icon: BarChart3 },
];

const errorMessage = (error) => error?.data?.message || error?.message || 'The kitchen workspace could not be loaded.';

export function useKitchenWorkspace() {
  const value = useContext(KitchenWorkspaceContext);
  if (!value) throw new Error('useKitchenWorkspace must be used inside KitchenManagerLayout');
  return value;
}

function WorkspaceLink({ item }) {
  const Icon = item.icon;
  return <NavLink to={item.to} className={({ isActive }) => `inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition ${isActive ? 'bg-white text-violet-700 shadow-sm dark:bg-gray-800 dark:text-violet-300' : 'text-gray-500 hover:text-violet-600 dark:text-gray-400'}`}><Icon size={14} />{item.label}</NavLink>;
}

export default function KitchenManagerLayout() {
  const { data: context, isLoading: contextLoading, error: contextError, refetch: refetchContext } = useGetKitchenContextQuery();
  const [selectedKitchenId, setSelectedKitchenId] = useState(() => localStorage.getItem(STORAGE_KEY) || '');
  const kitchens = context?.kitchens || [];

  useEffect(() => {
    if (!kitchens.length) return;
    const next = resolveKitchenSelection(selectedKitchenId, kitchens);
    if (next !== selectedKitchenId) setSelectedKitchenId(next);
    localStorage.setItem(STORAGE_KEY, next);
  }, [kitchens, selectedKitchenId]);

  const workspaceQuery = useGetKitchenWorkspaceQuery(selectedKitchenId, { skip: !selectedKitchenId });
  const selectedKitchen = kitchens.find((kitchen) => kitchen.id === selectedKitchenId) || kitchens[0];
  const value = useMemo(() => ({
    manager: context?.manager,
    kitchens,
    selectedKitchen,
    selectedKitchenId,
    setSelectedKitchenId: (id) => {
      localStorage.setItem(STORAGE_KEY, id);
      setSelectedKitchenId(id);
    },
    workspace: workspaceQuery.data,
    isLoading: contextLoading || workspaceQuery.isLoading || workspaceQuery.isFetching,
    refetch: workspaceQuery.refetch,
  }), [context?.manager, kitchens, selectedKitchen, selectedKitchenId, workspaceQuery.data, workspaceQuery.isLoading, workspaceQuery.isFetching, workspaceQuery.refetch, contextLoading]);

  const error = contextError || workspaceQuery.error;
  return <KitchenWorkspaceContext.Provider value={value}>
    <div className="kitchen-manager-catering min-h-full bg-gray-50 dark:bg-gray-900">
      <div className="border-b border-gray-200 bg-white px-4 py-4 dark:border-gray-700 dark:bg-gray-800 print:hidden sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white"><ChefHat size={20} /></div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-violet-500">Kitchen Manager Workspace</p>
              <p className="truncate text-sm font-bold text-gray-900 dark:text-white">{context?.manager?.name || 'Kitchen Manager'}</p>
            </div>
            {kitchens.length > 0 && <select aria-label="Active kitchen" value={selectedKitchenId} onChange={(event) => value.setSelectedKitchenId(event.target.value)} className="ml-2 max-w-56 rounded-xl border-gray-200 bg-gray-50 text-xs font-bold text-gray-700 focus:border-violet-400 focus:ring-violet-400 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200">
              {kitchens.map((kitchen) => <option key={kitchen.id} value={kitchen.id}>{kitchen.name}</option>)}
            </select>}
          </div>
          <nav className="flex max-w-full gap-1 overflow-x-auto rounded-xl bg-gray-50 p-1 dark:bg-gray-900" aria-label="Kitchen workspace navigation">{links.map((item) => <WorkspaceLink key={item.to} item={item} />)}</nav>
        </div>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {error ? <div className={`${panelClass} p-8 text-center`}><h2 className="font-bold text-rose-600">Kitchen workspace unavailable</h2><p className="mt-2 text-sm text-gray-500">{errorMessage(error)}</p><button onClick={() => contextError ? refetchContext() : workspaceQuery.refetch()} className={`${secondaryButton} mt-4`}>Try again</button></div>
          : contextLoading || (!workspaceQuery.data && selectedKitchenId) ? <div className={`${panelClass} p-10 text-center text-sm font-semibold text-gray-500`}>Loading kitchen workspace…</div>
            : !kitchens.length ? <div className={`${panelClass} p-10 text-center`}><h2 className="font-bold text-gray-900 dark:text-white">No active kitchen assignment</h2><p className="mt-2 text-sm text-gray-500">Ask your Client Admin to assign an active kitchen to this account.</p></div>
              : <Outlet />}
      </main>
    </div>
  </KitchenWorkspaceContext.Provider>;
}
