import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useGetKitchenContextQuery, useGetKitchenWorkspaceQuery } from '../../features/catering/cateringApi';
import { resolveKitchenSelection } from '../../features/catering/kitchenPortalData';
import { panelClass, secondaryButton } from '../apm/catering/components/CateringUI';

const STORAGE_KEY = 'apm-catering-active-kitchen';
const KitchenWorkspaceContext = createContext(null);

const errorMessage = (error) => error?.data?.message || error?.message || 'The kitchen workspace could not be loaded.';

export function useKitchenWorkspace() {
  const value = useContext(KitchenWorkspaceContext);
  if (!value) throw new Error('useKitchenWorkspace must be used inside KitchenManagerLayout');
  return value;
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
      <main className="mx-auto max-w-[1920px] px-4 py-6 sm:px-6 md:px-8">
        {error ? <div className={`${panelClass} p-8 text-center`}><h2 className="font-bold text-rose-600">Kitchen workspace unavailable</h2><p className="mt-2 text-sm text-gray-500">{errorMessage(error)}</p><button onClick={() => contextError ? refetchContext() : workspaceQuery.refetch()} className={`${secondaryButton} mt-4`}>Try again</button></div>
          : contextLoading || (!workspaceQuery.data && selectedKitchenId) ? <div className={`${panelClass} p-10 text-center text-sm font-semibold text-gray-500`}>Loading kitchen workspace…</div>
            : !kitchens.length ? <div className={`${panelClass} p-10 text-center`}><h2 className="font-bold text-gray-900 dark:text-white">No active kitchen assignment</h2><p className="mt-2 text-sm text-gray-500">Ask your Client Admin to assign an active kitchen to this account.</p></div>
              : <Outlet />}
      </main>
    </div>
  </KitchenWorkspaceContext.Provider>;
}
