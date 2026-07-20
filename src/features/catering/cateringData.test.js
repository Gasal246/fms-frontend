import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CATERING_SCHEMA_VERSION,
  calculateWastage,
  canDeleteRecord,
  createCateringSeed,
  getDashboardMetrics,
  loadCateringState,
  migrateCateringState,
  nextStatus,
  companyProfileFromUser,
  getCompanyCateringMetrics,
  parseStaffCSV,
  resolveCompanyFromUser,
  ORDER_FLOW,
  toCSV,
  validateCompanyStaffAllocation,
  validateRecord,
} from './cateringData.js';
import cateringReducer, { bulkAllocateCompanyCatering, bulkAssignStaffToWorkSite } from './cateringSlice.js';
import { buildChefSheet, dispatchedForLine, DISPATCH_ACTIONS, ORDER_ACTIONS, outstandingForLine, resolveKitchenSelection } from './kitchenPortalData.js';

const fixedNow = new Date('2026-07-11T08:00:00+04:00');

test('creates a complete, versioned Catering seed', () => {
  const state = createCateringSeed(fixedNow);
  assert.equal(state.schemaVersion, CATERING_SCHEMA_VERSION);
  assert.equal(state.schedules.length, 3);
  assert.ok(state.kitchens.length >= 2);
  assert.ok(state.localServers.length >= 3);
});

test('ignores persisted demo schemas and starts in live API mode', () => {
  const storage = { getItem: () => JSON.stringify({ schemaVersion: 0, schedules: [] }) };
  const state = loadCateringState(storage);
  assert.equal(state.schemaVersion, CATERING_SCHEMA_VERSION);
  assert.equal(state.schedules.length, 0);
  assert.equal(state.dataMode, 'Live API');
});

test('migrates v1 Catering state without losing existing Client Admin changes', () => {
  const v1 = createCateringSeed(fixedNow);
  v1.schemaVersion = 1;
  v1.schedules.push({ id: 'custom_schedule', name: 'Night Shift', startTime: '23:00', endTime: '23:30', status: 'Active' });
  delete v1.staffWorkSiteAssignments;
  delete v1.companyStaffCateringAllocations;
  const migrated = migrateCateringState(v1, fixedNow);
  assert.equal(migrated.schemaVersion, CATERING_SCHEMA_VERSION);
  assert.ok(migrated.schedules.some((item) => item.id === 'custom_schedule'));
  assert.ok(migrated.staffWorkSiteAssignments.length > 0);
  assert.ok(migrated.companyStaffCateringAllocations.length > 0);
});

test('resolves company users by ID then normalized name and creates unmatched profiles', () => {
  const state = createCateringSeed(fixedNow);
  assert.equal(resolveCompanyFromUser(state, { id: 'company_aramco' }).id, 'company_aramco');
  assert.equal(resolveCompanyFromUser(state, { id: 'external', company_name: ' aramco ' }).id, 'company_aramco');
  assert.equal(resolveCompanyFromUser(state, { id: 'external', company_name: 'New Company' }), null);
  assert.deepEqual(companyProfileFromUser({ id: 'external', company_name: 'New Company', email: 'admin@new.test' }), { id: 'external', name: 'New Company', email: 'admin@new.test', source: 'company-portal' });
});

test('computes dashboard metrics from operational records', () => {
  const state = createCateringSeed(fixedNow);
  const metrics = getDashboardMetrics(state, '2026-07-11');
  assert.equal(metrics.activeKitchens, 2);
  assert.equal(metrics.collectedMeals, 3);
  assert.equal(metrics.wastageToday, 9);
});

test('keeps Company Catering metrics scoped to the selected company', () => {
  const state = createCateringSeed(fixedNow);
  const aramco = getCompanyCateringMetrics(state, 'company_aramco', '2026-07-11');
  const sabic = getCompanyCateringMetrics(state, 'company_sabic', '2026-07-11');
  assert.equal(aramco.activeEntitlements, 2);
  assert.equal(sabic.activeEntitlements, 1);
  assert.equal(aramco.assignedStaff, 2);
  assert.equal(sabic.assignedStaff, 1);
});

test('calculates remaining quantity, wastage, and percentage', () => {
  assert.deepEqual(calculateWastage({ accepted: 100, served: 91, rejected: 2 }), { remaining: 9, wastage: 11, wastagePercent: 11 });
  assert.deepEqual(calculateWastage({ accepted: 0, served: 0, rejected: 0 }), { remaining: 0, wastage: 0, wastagePercent: 0 });
});

test('blocks duplicate overlapping tenant allocations', () => {
  const state = createCateringSeed(fixedNow);
  const duplicate = { ...state.tenantAllocations[0], id: 'new_allocation' };
  assert.match(validateRecord(state, 'tenantAllocations', duplicate), /overlapping active allocation/i);
});

test('blocks referenced schedule and category deletion', () => {
  const state = createCateringSeed(fixedNow);
  assert.equal(canDeleteRecord(state, 'schedules', 'schedule_breakfast').allowed, false);
  assert.equal(canDeleteRecord(state, 'categories', 'category_kerala').allowed, false);
});

test('guards kitchen assignment overlap and preorder duplicates', () => {
  const state = createCateringSeed(fixedNow);
  const kitchen = { ...state.kitchens[0], id: 'duplicate_kitchen', name: 'Duplicate Kitchen' };
  assert.match(validateRecord(state, 'kitchens', kitchen), /already covers/i);
  const preorder = { ...state.preorderRequests[0], id: 'duplicate_preorder' };
  assert.match(validateRecord(state, 'preorderRequests', preorder), /already exists/i);
});

test('bulk work-site assignment closes the old record and skips same-site duplicates', () => {
  const state = createCateringSeed(fixedNow);
  state.workSites.push({ id: 'site_aramco_2', companyId: 'company_aramco', campId: 'camp_a', name: 'Second Site', code: 'AWS-02', location: 'Riyadh', status: 'Active' });
  const moved = cateringReducer(state, bulkAssignStaffToWorkSite({ companyId: 'company_aramco', workSiteId: 'site_aramco_2', staffIds: ['tenant_2'], assignedAt: '2026-07-11T10:00:00.000Z' }));
  const tenantHistory = moved.staffWorkSiteAssignments.filter((item) => item.staffId === 'tenant_2');
  assert.equal(tenantHistory.filter((item) => item.status === 1).length, 1);
  assert.equal(tenantHistory.find((item) => item.workSiteId === 'site_1').status, 0);
  assert.equal(tenantHistory.find((item) => item.workSiteId === 'site_aramco_2').status, 1);
  const repeated = cateringReducer(moved, bulkAssignStaffToWorkSite({ companyId: 'company_aramco', workSiteId: 'site_aramco_2', staffIds: ['tenant_2'] }));
  assert.equal(repeated.staffWorkSiteAssignments.filter((item) => item.staffId === 'tenant_2').length, 2);
});

test('rejects cross-company staff mutations', () => {
  const state = createCateringSeed(fixedNow);
  const assigned = cateringReducer(state, bulkAssignStaffToWorkSite({ companyId: 'company_aramco', workSiteId: 'site_1', staffIds: ['tenant_3'] }));
  assert.match(assigned.lastError, /do not belong/i);
  assert.equal(assigned.staffWorkSiteAssignments.filter((item) => item.companyId === 'company_aramco' && item.staffId === 'tenant_3').length, 0);
});

test('bulk Catering allocation replaces overlaps, retains history, and rebuilds only that company summary', () => {
  const state = createCateringSeed(fixedNow);
  const sabicBefore = state.companyAllocations.filter((item) => item.companyId === 'company_sabic').length;
  const updated = cateringReducer(state, bulkAllocateCompanyCatering({ companyId: 'company_aramco', staffIds: ['tenant_2'], workSiteId: 'site_1', collectionLocation: 'Work Site', counterId: 'counter_3', diningAreaId: '', scheduleIds: ['schedule_lunch'], categoryId: 'category_punjab', collectionLimit: 1, preorderEnabled: false, collectFromScheduleId: '', collectToScheduleId: '', effectiveFrom: '2026-07-11', effectiveTo: '2026-07-20', allocatedAt: '2026-07-11T11:00:00.000Z' }));
  const records = updated.companyStaffCateringAllocations.filter((item) => item.companyId === 'company_aramco' && item.staffId === 'tenant_2');
  assert.equal(records.filter((item) => item.status === 'Active').length, 1);
  assert.ok(records.some((item) => item.status === 'Inactive'));
  assert.ok(updated.companyAllocations.some((item) => item.companyId === 'company_aramco' && item.staffCount >= 1));
  assert.equal(updated.companyAllocations.filter((item) => item.companyId === 'company_sabic').length, sabicBefore);
});

test('validates dependent collection and preorder fields', () => {
  const state = createCateringSeed(fixedNow);
  const base = { companyId: 'company_aramco', staffIds: ['tenant_2'], scheduleIds: ['schedule_lunch'], categoryId: 'category_punjab', effectiveFrom: '2026-07-11', collectionLocation: 'Work Site', workSiteId: 'site_1', counterId: '' };
  assert.match(validateCompanyStaffAllocation(state, base), /counter/i);
  assert.match(validateCompanyStaffAllocation(state, { ...base, counterId: 'counter_3', preorderEnabled: true }), /collect-from/i);
  assert.match(validateCompanyStaffAllocation(state, { ...base, counterId: 'counter_3', preorderEnabled: true, collectFromScheduleId: 'schedule_lunch', collectToScheduleId: 'schedule_lunch' }), /must be different/i);
});

test('requires a rejection reason for rejected dispatch quantities', () => {
  const state = createCateringSeed(fixedNow);
  const dispatch = { ...state.dispatches[0], id: 'new_dispatch', rejected: 3, rejectionReason: '' };
  assert.match(validateRecord(state, 'dispatches', dispatch), /rejection reason/i);
});

test('advances statuses without passing the final state', () => {
  assert.equal(nextStatus('Draft', ORDER_FLOW), 'Generated');
  assert.equal(nextStatus('Completed', ORDER_FLOW), 'Completed');
});

test('escapes CSV values and arrays safely', () => {
  const csv = toCSV([{ name: 'Central, "Main"', tags: ['A', 'B'] }], [{ label: 'Name', value: 'name' }, { label: 'Tags', value: 'tags' }]);
  assert.match(csv, /"Central, ""Main"""/);
  assert.match(csv, /"A; B"/);
});

test('parses quoted staff CSV rows for employee and email matching', () => {
  const rows = parseStaffCSV('employee_id,email,name\r\nAR-2041,m.imran@aramco.demo,"Imran, Muhammad"\r\n');
  assert.deepEqual(rows, [{ employee_id: 'AR-2041', email: 'm.imran@aramco.demo', name: 'Imran, Muhammad' }]);
});

test('recovers a removed kitchen selection and keeps a valid selection', () => {
  const kitchens = [{ id: 'k1' }, { id: 'k2' }];
  assert.equal(resolveKitchenSelection('k2', kitchens), 'k2');
  assert.equal(resolveKitchenSelection('removed', kitchens), 'k1');
  assert.equal(resolveKitchenSelection('removed', []), '');
});

test('exposes only the permitted Kitchen Manager workflow actions', () => {
  assert.deepEqual(Object.keys(ORDER_ACTIONS), ['Sent', 'Accepted', 'Preparing']);
  assert.equal(ORDER_ACTIONS.Ready, undefined);
  assert.deepEqual(Object.keys(DISPATCH_ACTIONS), ['Generated', 'Ready']);
});

test('calculates partial dispatch quantities without exceeding a line', () => {
  const dispatches = [{ id: 'd1', orderId: 'o1', lineId: 'l1', dispatchedQuantity: 4 }, { id: 'd2', orderId: 'o1', lineId: 'l1', delivered: 3 }];
  assert.equal(dispatchedForLine(dispatches, 'o1', 'l1'), 7);
  assert.equal(outstandingForLine({ id: 'l1', quantity: 10 }, dispatches, 'o1'), 3);
  assert.equal(outstandingForLine({ id: 'l1', quantity: 10 }, dispatches, 'o1', 'd2'), 6);
});

test('groups chef preparation by schedule/category and preserves destinations', () => {
  const sheet = buildChefSheet([
    { id: 'o1', date: '2026-07-20', scheduleId: 'breakfast', categoryId: 'veg', quantity: 12, lines: [{ destinationType: 'Camp', destinationId: 'c1', quantity: 12 }] },
    { id: 'o2', date: '2026-07-20', scheduleId: 'breakfast', categoryId: 'veg', quantity: 8, lines: [{ destinationType: 'Work Site', destinationId: 'w1', quantity: 8 }] },
  ], '2026-07-20');
  assert.deepEqual(sheet.totals, [{ scheduleId: 'breakfast', categoryId: 'veg', count: 20 }]);
  assert.equal(sheet.destinations.length, 2);
});
