import { createSlice } from '@reduxjs/toolkit';
import {
  canDeleteRecord,
  DEMAND_FLOW,
  DISPATCH_FLOW,
  loadCateringState,
  makeId,
  nextStatus,
  ORDER_FLOW,
  validateRecord,
  WASTAGE_FLOW,
  calculateWastage,
  companyProfileFromUser,
  resolveCompanyFromUser,
  validateCompanyStaffAllocation,
  validateCompanyWorkSite,
} from './cateringData.js';

const initialState = { ...loadCateringState(), lastError: '', lastAction: '' };

const rebuildCompanyAllocationSummary = (state, companyId) => {
  const active = state.companyStaffCateringAllocations.filter((item) => item.companyId === companyId && item.status === 'Active');
  const groups = new Map();
  active.forEach((item) => {
    const key = `${item.workSiteId || 'no-site'}:${item.collectionLocation}:${item.diningAreaId || item.counterId || 'destination'}`;
    const current = groups.get(key) || { records: [], sample: item };
    current.records.push(item);
    groups.set(key, current);
  });
  state.companyAllocations = state.companyAllocations.filter((item) => item.companyId !== companyId);
  groups.forEach(({ records, sample }, key) => {
    const schedules = [...new Set(records.flatMap((item) => item.scheduleIds || []))];
    state.companyAllocations.push({
      id: `company_summary_${companyId}_${key.replaceAll(':', '_')}`,
      companyId,
      workSiteId: sample.workSiteId || '',
      collectionLocation: sample.collectionLocation,
      diningAreaId: sample.diningAreaId || '',
      counterId: sample.counterId || '',
      scheduleIds: schedules,
      categoryId: sample.categoryId,
      staffCount: new Set(records.map((item) => item.staffId)).size,
      preorderEnabled: records.some((item) => item.preorderEnabled),
      preorderCount: records.filter((item) => item.preorderEnabled).length,
      expectedDemand: records.reduce((sum, item) => sum + (item.scheduleIds?.length || 0) * Number(item.collectionLimit || 1), 0),
      status: 'Active',
      updatedAt: new Date().toISOString(),
    });
  });
};

const cateringSlice = createSlice({
  name: 'catering',
  initialState,
  reducers: {
    hydrateCatering: (state, action) => ({ ...action.payload, lastError: '', lastAction: '' }),
    setCateringError: (state, action) => { state.lastError = action.payload; },
    clearCateringFeedback: (state) => { state.lastError = ''; state.lastAction = ''; },
    ensureCompanyProfile: (state, action) => {
      const existing = resolveCompanyFromUser(state, action.payload || {});
      if (existing) return;
      state.masters.companies.push(companyProfileFromUser(action.payload || {}));
      state.lastAction = 'Company Catering profile created';
    },
    mergeCompanyTenantData: (state, action) => {
      const { companyId, tenants = [] } = action.payload || {};
      tenants.forEach((tenant) => {
        const normalized = { ...tenant, companyId };
        const index = state.masters.tenants.findIndex((item) => String(item.id) === String(normalized.id));
        if (index >= 0) state.masters.tenants[index] = { ...state.masters.tenants[index], ...normalized };
        else state.masters.tenants.push(normalized);
      });
      if (tenants.length) state.dataMode = 'Live company staff + demo catering';
    },
    mergeMasterData: (state, action) => {
      const { camps, zones, companies, tenants } = action.payload || {};
      const merge = (current, incoming) => [...current, ...incoming.filter((row) => !current.some((item) => item.id === row.id))];
      if (camps?.length) state.masters.camps = merge(state.masters.camps, camps);
      if (zones?.length) state.masters.zones = merge(state.masters.zones, zones);
      if (companies?.length) state.masters.companies = merge(state.masters.companies, companies);
      if (tenants?.length) state.masters.tenants = merge(state.masters.tenants, tenants);
      if (camps?.length || zones?.length || companies?.length || tenants?.length) state.dataMode = 'Live masters + demo catering';
    },
    upsertCateringRecord: (state, action) => {
      const { entity, record } = action.payload;
      const nextRecord = { ...record, id: record.id || makeId(entity.slice(0, 3)), updatedAt: new Date().toISOString() };
      if (entity === 'wastage') Object.assign(nextRecord, calculateWastage(nextRecord));
      const error = validateRecord(state, entity, nextRecord);
      if (error) { state.lastError = error; return; }
      const index = state[entity]?.findIndex((row) => row.id === nextRecord.id);
      if (index >= 0) state[entity][index] = nextRecord;
      else state[entity].push(nextRecord);
      state.lastAction = `${record.id ? 'Updated' : 'Created'} successfully`;
      state.lastError = '';
    },
    upsertCompanyWorkSite: (state, action) => {
      const record = { ...action.payload, id: action.payload.id || makeId('site'), updatedAt: new Date().toISOString() };
      const error = validateCompanyWorkSite(state, record);
      if (error) { state.lastError = error; return; }
      const index = state.workSites.findIndex((site) => site.id === record.id);
      if (index >= 0) state.workSites[index] = record;
      else state.workSites.push(record);
      state.lastError = '';
      state.lastAction = `Work site ${action.payload.id ? 'updated' : 'created'}`;
    },
    bulkAssignStaffToWorkSite: (state, action) => {
      const { companyId, workSiteId, staffIds = [], assignedAt = new Date().toISOString() } = action.payload || {};
      const site = state.workSites.find((item) => item.id === workSiteId && item.companyId === companyId);
      const invalidStaff = staffIds.some((staffId) => !state.masters.tenants.some((tenant) => tenant.id === staffId && tenant.companyId === companyId));
      if (!site || !staffIds.length || invalidStaff) { state.lastError = !site ? 'Work site not found for this company' : !staffIds.length ? 'Select at least one staff member' : 'One or more selected staff do not belong to this company'; return; }
      let created = 0;
      let skipped = 0;
      staffIds.forEach((staffId) => {
        const current = state.staffWorkSiteAssignments.find((item) => item.companyId === companyId && item.staffId === staffId && item.status === 1);
        if (current?.workSiteId === workSiteId) { skipped += 1; return; }
        if (current) { current.status = 0; current.endedAt = assignedAt; }
        state.staffWorkSiteAssignments.push({ id: makeId('wsa'), companyId, staffId, workSiteId, status: 1, startedAt: assignedAt, endedAt: '' });
        created += 1;
      });
      state.lastError = '';
      state.lastAction = `${created} staff assigned${skipped ? `, ${skipped} already assigned` : ''}`;
    },
    bulkAllocateCompanyCatering: (state, action) => {
      const payload = action.payload || {};
      const error = validateCompanyStaffAllocation(state, payload);
      if (error) { state.lastError = error; return; }
      const allocatedAt = payload.allocatedAt || new Date().toISOString();
      payload.staffIds.forEach((staffId) => {
        state.companyStaffCateringAllocations.forEach((current) => {
          const overlaps = current.companyId === payload.companyId && current.staffId === staffId && current.status === 'Active'
            && current.scheduleIds?.some((id) => payload.scheduleIds.includes(id))
            && current.effectiveFrom <= (payload.effectiveTo || '9999-12-31')
            && (current.effectiveTo || '9999-12-31') >= payload.effectiveFrom;
          if (overlaps) { current.status = 'Inactive'; current.endedAt = allocatedAt; }
        });
        state.companyStaffCateringAllocations.push({
          id: makeId('sca'),
          companyId: payload.companyId,
          staffId,
          workSiteId: payload.workSiteId || '',
          collectionLocation: payload.collectionLocation,
          diningAreaId: payload.diningAreaId || '',
          counterId: payload.counterId || '',
          scheduleIds: payload.scheduleIds,
          categoryId: payload.categoryId,
          collectionLimit: Number(payload.collectionLimit || 1),
          preorderEnabled: Boolean(payload.preorderEnabled),
          collectFromScheduleId: payload.preorderEnabled ? payload.collectFromScheduleId : '',
          collectToScheduleId: payload.preorderEnabled ? payload.collectToScheduleId : '',
          effectiveFrom: payload.effectiveFrom,
          effectiveTo: payload.effectiveTo || '',
          status: 'Active',
          startedAt: allocatedAt,
          endedAt: '',
        });
      });
      rebuildCompanyAllocationSummary(state, payload.companyId);
      state.lastError = '';
      state.lastAction = `${payload.staffIds.length} staff Catering allocation${payload.staffIds.length === 1 ? '' : 's'} saved`;
    },
    removeCateringRecord: (state, action) => {
      const { entity, id } = action.payload;
      const verdict = canDeleteRecord(state, entity, id);
      if (!verdict.allowed) { state.lastError = verdict.reason; return; }
      state[entity] = state[entity].filter((row) => row.id !== id);
      state.lastAction = 'Record deleted';
      state.lastError = '';
    },
    patchCateringRecord: (state, action) => {
      const { entity, id, changes, message = 'Record updated' } = action.payload;
      const row = state[entity]?.find((item) => item.id === id);
      if (!row) { state.lastError = 'Record not found'; return; }
      Object.assign(row, changes, { updatedAt: new Date().toISOString() });
      state.lastAction = message;
      state.lastError = '';
    },
    advanceCateringStatus: (state, action) => {
      const { entity, id } = action.payload;
      const row = state[entity]?.find((item) => item.id === id);
      if (!row) { state.lastError = 'Record not found'; return; }
      const flow = entity === 'kitchenOrders' ? ORDER_FLOW : entity === 'dispatches' ? DISPATCH_FLOW : entity === 'demands' ? DEMAND_FLOW : entity === 'wastage' ? WASTAGE_FLOW : [];
      const next = nextStatus(row.status, flow);
      if (next === row.status) { state.lastError = 'This workflow is already complete'; return; }
      row.status = next;
      row.updatedAt = new Date().toISOString();
      state.lastAction = `Moved to ${next}`;
      state.lastError = '';
    },
    adjustDemand: (state, action) => {
      const row = state.demands.find((item) => item.id === action.payload.id);
      if (!row) return;
      row.adjustment = Number(action.payload.adjustment || 0);
      row.final = Number(row.expected || 0) + Number(row.preorder || 0) + row.adjustment;
      state.lastAction = 'Demand adjustment saved';
    },
    generateTomorrowDemand: (state) => {
      state.demands.forEach((row) => { if (row.status === 'Draft') row.status = 'Generated'; });
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const serviceDate = tomorrow.toISOString().slice(0, 10);
      state.companyAllocations.filter((item) => item.status === 'Active').forEach((summary) => {
        summary.scheduleIds.forEach((scheduleId) => {
          const destinationId = summary.workSiteId || state.diningAreas.find((item) => item.id === summary.diningAreaId)?.campId;
          if (!destinationId) return;
          const kitchen = state.kitchens.find((item) => summary.workSiteId ? item.workSiteIds?.includes(summary.workSiteId) : item.campIds?.includes(destinationId));
          if (!kitchen) return;
          let demand = state.demands.find((item) => item.date === serviceDate && item.destinationId === destinationId && item.scheduleId === scheduleId && item.categoryId === summary.categoryId);
          if (!demand) {
            demand = { id: makeId('demand'), date: serviceDate, kitchenId: kitchen.id, destinationType: summary.workSiteId ? 'Work Site' : 'Camp', destinationId, scheduleId, categoryId: summary.categoryId, expected: 0, preorder: 0, adjustment: 0, final: 0, status: 'Generated' };
            state.demands.push(demand);
          }
          demand.expected = summary.expectedDemand;
          demand.preorder = summary.preorderCount;
          demand.final = Number(demand.expected) + Number(demand.preorder) + Number(demand.adjustment || 0);
        });
      });
      state.lastAction = 'Tomorrow demand generated';
    },
    forceServerSync: (state, action) => {
      const server = state.localServers.find((row) => row.id === action.payload);
      if (!server) return;
      server.status = 'Healthy';
      server.lastSync = new Date().toISOString();
      server.pendingLogs = 0;
      server.failedLogs = 0;
      state.lastAction = `${server.name} synchronized`;
    },
  },
});

export const {
  hydrateCatering,
  setCateringError,
  clearCateringFeedback,
  ensureCompanyProfile,
  mergeCompanyTenantData,
  mergeMasterData,
  upsertCateringRecord,
  upsertCompanyWorkSite,
  bulkAssignStaffToWorkSite,
  bulkAllocateCompanyCatering,
  removeCateringRecord,
  patchCateringRecord,
  advanceCateringStatus,
  adjustDemand,
  generateTomorrowDemand,
  forceServerSync,
} = cateringSlice.actions;

export default cateringSlice.reducer;
