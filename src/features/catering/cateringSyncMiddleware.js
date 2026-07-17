import { createListenerMiddleware } from '@reduxjs/toolkit';
import { cateringApi } from './cateringApi';
import { setCateringError } from './cateringSlice';

export const cateringSyncMiddleware = createListenerMiddleware();

const syncedActions = new Set([
  'catering/upsertCateringRecord', 'catering/upsertCompanyWorkSite', 'catering/removeCateringRecord',
  'catering/patchCateringRecord', 'catering/advanceCateringStatus', 'catering/adjustDemand',
  'catering/bulkAssignStaffToWorkSite', 'catering/bulkAllocateCompanyCatering',
  'catering/generateTomorrowDemand', 'catering/forceServerSync',
]);

cateringSyncMiddleware.startListening({
  predicate: (action) => syncedActions.has(action.type),
  effect: async (action, api) => {
    const before = api.getOriginalState().catering;
    const after = api.getState().catering;
    const request = (endpoint, payload) => api.dispatch(cateringApi.endpoints[endpoint].initiate(payload)).unwrap();
    try {
      if (action.type === 'catering/upsertCateringRecord') {
        const { entity, record } = action.payload;
        const saved = after[entity].find((row) => row.id === record.id) || after[entity].at(-1);
        await request('saveCateringRecord', { entity, record: saved, isNew: !record.id });
      } else if (action.type === 'catering/upsertCompanyWorkSite') {
        const record = action.payload;
        const saved = after.workSites.find((row) => row.id === record.id) || after.workSites.at(-1);
        await request('saveCateringRecord', { entity: 'workSites', record: saved, isNew: !record.id });
      } else if (action.type === 'catering/removeCateringRecord') {
        const { entity, id } = action.payload;
        if (!after[entity].some((row) => row.id === id)) await request('deleteCateringRecord', { entity, id });
      } else if (action.type === 'catering/bulkAssignStaffToWorkSite') {
        await request('assignWorkSiteStaff', action.payload);
      } else if (action.type === 'catering/bulkAllocateCompanyCatering') {
        await request('allocateCompanyStaff', action.payload);
      } else if (action.type === 'catering/advanceCateringStatus') {
        const { entity, id } = action.payload;
        const original = before[entity].find((row) => row.id === id);
        if (original) await request('transitionCateringRecord', { entity, id, expectedStatus: original.status, version: original.version });
      } else if (action.type === 'catering/generateTomorrowDemand') {
        const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
        await request('generateDemand', tomorrow.toISOString().slice(0, 10));
      } else {
        const entity = action.payload?.entity || (action.type.includes('adjustDemand') ? 'demands' : action.type.includes('forceServerSync') ? 'localServers' : null);
        if (entity) {
          const id = action.payload?.id || action.payload;
          const record = after[entity].find((row) => row.id === id);
          if (record) await request('saveCateringRecord', { entity, record, isNew: false });
        }
      }
    } catch (error) {
      api.dispatch(setCateringError(error?.data?.message || error?.message || 'Catering change could not be saved'));
      api.dispatch(cateringApi.util.invalidateTags(['Catering']));
    }
  },
});
