export const CATERING_STORAGE_KEY = 'fms.apm.catering.v1';
export const CATERING_SCHEMA_VERSION = 3;

export const ORDER_FLOW = ['Draft', 'Generated', 'Reviewed', 'Confirmed', 'Sent', 'Accepted', 'Preparing', 'Ready', 'Dispatched', 'Delivered', 'Received', 'Completed'];
export const DISPATCH_FLOW = ['Generated', 'Ready', 'Dispatched', 'Reached', 'Received', 'Completed'];
export const DEMAND_FLOW = ['Draft', 'Generated', 'Confirmed', 'Sent'];
export const WASTAGE_FLOW = ['Pending Approval', 'Approved'];

const dateOffset = (base, days) => {
  const d = new Date(base);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const stamp = (base, hour, minute = 0) => {
  const d = new Date(base);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

export const makeId = (prefix = 'cat') => `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

export function createCateringSeed(now = new Date()) {
  const today = dateOffset(now, 0);
  const tomorrow = dateOffset(now, 1);
  const yesterday = dateOffset(now, -1);
  const nextWeek = dateOffset(now, 7);

  return {
    schemaVersion: CATERING_SCHEMA_VERSION,
    seededAt: new Date(now).toISOString(),
    dataMode: 'Demo fallback',
    masters: {
      camps: [
        { id: 'camp_a', name: 'MAWREF Central Camp', city: 'Riyadh' },
        { id: 'camp_b', name: 'MAWREF East Camp', city: 'Dammam' },
        { id: 'camp_c', name: 'MAWREF Industrial Village', city: 'Jubail' },
      ],
      zones: [
        { id: 'zone_a1', campId: 'camp_a', name: 'Zone A' },
        { id: 'zone_a2', campId: 'camp_a', name: 'Zone B' },
        { id: 'zone_b1', campId: 'camp_b', name: 'Residential Zone' },
        { id: 'zone_c1', campId: 'camp_c', name: 'North Zone' },
      ],
      companies: [
        { id: 'company_aramco', name: 'ARAMCO' },
        { id: 'company_sabic', name: 'SABIC Contractors' },
        { id: 'company_maaden', name: 'Ma’aden Projects' },
      ],
      tenants: [
        { id: 'tenant_1', employeeId: 'MW-1001', name: 'Abdul Rahman', email: 'abdul.rahman@demo.test', campId: 'camp_a', zoneId: 'zone_a1', companyId: '', room: 'A-101', department: 'Operations', grade: 'General', nationality: 'Indian', status: 'Active' },
        { id: 'tenant_2', employeeId: 'AR-2041', name: 'Muhammad Imran', email: 'm.imran@aramco.demo', campId: 'camp_a', zoneId: 'zone_a1', companyId: 'company_aramco', room: 'A-102', department: 'Maintenance', grade: 'Skilled', nationality: 'Pakistani', status: 'Active' },
        { id: 'tenant_3', employeeId: 'SB-1188', name: 'Suresh Kumar', email: 'suresh.kumar@sabic.demo', campId: 'camp_b', zoneId: 'zone_b1', companyId: 'company_sabic', room: 'B-220', department: 'Projects', grade: 'Supervisor', nationality: 'Indian', status: 'Active' },
        { id: 'tenant_4', employeeId: 'MW-1004', name: 'Rafiq Ahmed', email: 'rafiq.ahmed@demo.test', campId: 'camp_c', zoneId: 'zone_c1', companyId: '', room: 'C-014', department: 'Logistics', grade: 'General', nationality: 'Bangladeshi', status: 'Active' },
        { id: 'tenant_5', employeeId: 'AR-2077', name: 'Arun Prakash', email: 'arun.prakash@aramco.demo', campId: 'camp_a', zoneId: 'zone_a2', companyId: 'company_aramco', room: 'A-312', department: 'Engineering', grade: 'Skilled', nationality: 'Indian', status: 'Active' },
      ],
    },
    workSites: [
      { id: 'site_1', companyId: 'company_aramco', campId: 'camp_a', name: 'ARAMCO Work Site 01', code: 'AWS-01', location: 'Riyadh Industrial Area', contactPerson: 'Khalid Mansour', status: 'Active' },
      { id: 'site_2', companyId: 'company_sabic', campId: 'camp_b', name: 'SABIC Expansion Site', code: 'SES-02', location: 'Dammam', contactPerson: 'Omar Saleh', status: 'Active' },
    ],
    staffWorkSiteAssignments: [
      { id: 'work_assignment_1', companyId: 'company_aramco', staffId: 'tenant_2', workSiteId: 'site_1', status: 1, startedAt: yesterday, endedAt: '' },
      { id: 'work_assignment_2', companyId: 'company_aramco', staffId: 'tenant_5', workSiteId: 'site_1', status: 1, startedAt: today, endedAt: '' },
      { id: 'work_assignment_3', companyId: 'company_sabic', staffId: 'tenant_3', workSiteId: 'site_2', status: 1, startedAt: yesterday, endedAt: '' },
    ],
    schedules: [
      { id: 'schedule_breakfast', name: 'Breakfast', startTime: '06:00', endTime: '09:00', bufferMinutes: 60, displayOrder: 1, status: 'Active' },
      { id: 'schedule_lunch', name: 'Lunch', startTime: '12:00', endTime: '15:00', bufferMinutes: 60, displayOrder: 2, status: 'Active' },
      { id: 'schedule_dinner', name: 'Dinner', startTime: '18:00', endTime: '21:00', bufferMinutes: 60, displayOrder: 3, status: 'Active' },
    ],
    categories: [
      { id: 'category_kerala', group: 'Malayali', state: 'Kerala', name: 'Kerala Non-Veg', foodType: 'Non-Veg', description: 'Kerala-style non-vegetarian entitlement', status: 'Active' },
      { id: 'category_punjab', group: 'Pakistani', state: 'Punjab', name: 'Punjab Non-Veg', foodType: 'Non-Veg', description: 'Pakistani Punjab menu category', status: 'Active' },
      { id: 'category_tamil', group: 'Tamil', state: 'Tamil Nadu', name: 'Tamil Veg', foodType: 'Veg', description: 'Tamil vegetarian entitlement', status: 'Active' },
    ],
    grades: [
      { id: 'grade_general', name: 'General', categories: ['category_kerala', 'category_punjab'], status: 'Active' },
      { id: 'grade_skilled', name: 'Skilled', categories: ['category_kerala', 'category_tamil'], status: 'Active' },
      { id: 'grade_supervisor', name: 'Supervisor', categories: ['category_kerala', 'category_punjab', 'category_tamil'], status: 'Active' },
    ],
    kitchens: [
      { id: 'kitchen_central', name: 'MAWREF Central Kitchen', code: 'KTC-001', address: 'Central Camp, Riyadh', phone: '+966 11 555 0180', campIds: ['camp_a', 'camp_b'], workSiteIds: ['site_1'], scheduleIds: ['schedule_breakfast', 'schedule_lunch', 'schedule_dinner'], categoryIds: ['category_kerala', 'category_punjab', 'category_tamil'], status: 'Active' },
      { id: 'kitchen_east', name: 'Eastern Operations Kitchen', code: 'KTC-002', address: 'East Camp, Dammam', phone: '+966 13 555 0118', campIds: ['camp_c'], workSiteIds: ['site_2'], scheduleIds: ['schedule_lunch', 'schedule_dinner'], categoryIds: ['category_kerala', 'category_punjab'], status: 'Active' },
    ],
    kitchenManagers: [
      { id: 'manager_1', kitchenId: 'kitchen_central', name: 'Faisal Al Harbi', email: 'faisal.kitchen@mawref.demo', phone: '+966 50 555 0101', status: 'Active' },
      { id: 'manager_2', kitchenId: 'kitchen_east', name: 'Nabeel Khan', email: 'nabeel.kitchen@mawref.demo', phone: '+966 50 555 0102', status: 'Active' },
    ],
    diningAreas: [
      { id: 'dining_central', campId: 'camp_a', zoneId: 'zone_a1', name: 'Central Dining Hall', code: 'DA-001', location: 'Building C, Ground Floor', capacity: 420, layers: ['Entry', 'Counter Entrance', 'Final Serving'], scheduleIds: ['schedule_breakfast', 'schedule_lunch', 'schedule_dinner'], categoryIds: ['category_kerala', 'category_punjab', 'category_tamil'], gradeIds: ['grade_general', 'grade_skilled', 'grade_supervisor'], status: 'Active' },
      { id: 'dining_east', campId: 'camp_b', zoneId: 'zone_b1', name: 'East Camp Dining Area', code: 'DA-002', location: 'Community Block', capacity: 260, layers: ['Entry', 'Final Serving'], scheduleIds: ['schedule_breakfast', 'schedule_lunch', 'schedule_dinner'], categoryIds: ['category_kerala', 'category_punjab'], gradeIds: ['grade_general', 'grade_supervisor'], status: 'Active' },
    ],
    counters: [
      { id: 'counter_1', type: 'Dining Area', campId: 'camp_a', zoneId: 'zone_a1', diningAreaId: 'dining_central', workSiteId: '', name: 'Central Entry Gate', code: 'CTR-001', layer: 'Entry', scheduleIds: ['schedule_breakfast', 'schedule_lunch', 'schedule_dinner'], categoryIds: ['category_kerala', 'category_punjab', 'category_tamil'], gradeIds: ['grade_general', 'grade_skilled', 'grade_supervisor'], location: 'Main entrance', status: 'Active' },
      { id: 'counter_2', type: 'Dining Area', campId: 'camp_a', zoneId: 'zone_a1', diningAreaId: 'dining_central', workSiteId: '', name: 'Serving Line A', code: 'CTR-002', layer: 'Final Serving', scheduleIds: ['schedule_breakfast', 'schedule_lunch', 'schedule_dinner'], categoryIds: ['category_kerala', 'category_tamil'], gradeIds: ['grade_general', 'grade_skilled', 'grade_supervisor'], location: 'Hall A', status: 'Active' },
      { id: 'counter_3', type: 'Work Site', campId: 'camp_a', zoneId: '', diningAreaId: '', workSiteId: 'site_1', name: 'ARAMCO Site Counter', code: 'CTR-003', layer: 'Final Serving', scheduleIds: ['schedule_lunch'], categoryIds: ['category_punjab'], gradeIds: ['grade_skilled'], location: 'Work Site 01 canteen', status: 'Active' },
    ],
    machines: [
      { id: 'machine_1', machineId: 'APM-TAB-0001', name: 'Central Gate Tablet', counterId: 'counter_1', layer: 'Entry', installationStatus: 'Activated', currentStaff: 'Azeez Rahman', lastPing: stamp(now, 8, 47), lastSync: stamp(now, 8, 45), status: 'Active' },
      { id: 'machine_2', machineId: 'APM-TAB-0002', name: 'Serving A Tablet', counterId: 'counter_2', layer: 'Final Serving', installationStatus: 'Activated', currentStaff: 'Ramesh Pillai', lastPing: stamp(now, 8, 46), lastSync: stamp(now, 8, 44), status: 'Active' },
      { id: 'machine_3', machineId: 'APM-TAB-0003', name: 'Work Site Tablet', counterId: 'counter_3', layer: 'Final Serving', installationStatus: 'Pending', currentStaff: '', lastPing: '', lastSync: '', status: 'Maintenance' },
    ],
    counterStaff: [
      { id: 'staff_1', name: 'Azeez Rahman', phone: '+966 54 555 1001', email: 'azeez.counter@mawref.demo', code: 'CS-001', counterIds: ['counter_1'], biometricStatus: 'Registered', status: 'Active', lastSession: stamp(now, 6, 4) },
      { id: 'staff_2', name: 'Ramesh Pillai', phone: '+966 54 555 1002', email: 'ramesh.counter@mawref.demo', code: 'CS-002', counterIds: ['counter_2'], biometricStatus: 'Registered', status: 'Active', lastSession: stamp(now, 6, 7) },
      { id: 'staff_3', name: 'Saleem Pasha', phone: '+966 54 555 1003', email: 'saleem.counter@mawref.demo', code: 'CS-003', counterIds: ['counter_3'], biometricStatus: 'Pending', status: 'Active', lastSession: '' },
    ],
    tenantAllocations: [
      { id: 'allocation_1', tenantId: 'tenant_1', campId: 'camp_a', diningAreaId: 'dining_central', scheduleIds: ['schedule_breakfast', 'schedule_lunch', 'schedule_dinner'], categoryId: 'category_kerala', grade: 'General', collectionLimit: 1, preorderEnabled: true, effectiveFrom: yesterday, effectiveTo: nextWeek, status: 'Active', override: false },
      { id: 'allocation_2', tenantId: 'tenant_4', campId: 'camp_c', diningAreaId: 'dining_east', scheduleIds: ['schedule_lunch', 'schedule_dinner'], categoryId: 'category_punjab', grade: 'General', collectionLimit: 1, preorderEnabled: false, effectiveFrom: today, effectiveTo: nextWeek, status: 'Active', override: false },
    ],
    companyAllocations: [
      { id: 'company_allocation_1', companyId: 'company_aramco', workSiteId: 'site_1', staffCount: 185, collectionLocation: 'Work Site', counterId: 'counter_3', scheduleIds: ['schedule_lunch'], categoryId: 'category_punjab', preorderEnabled: true, preorderCount: 14, expectedDemand: 199, status: 'Active' },
      { id: 'company_allocation_2', companyId: 'company_sabic', workSiteId: 'site_2', staffCount: 92, collectionLocation: 'Dining Area', diningAreaId: 'dining_east', scheduleIds: ['schedule_breakfast', 'schedule_dinner'], categoryId: 'category_kerala', preorderEnabled: false, preorderCount: 0, expectedDemand: 184, status: 'Active' },
    ],
    companyStaffCateringAllocations: [
      { id: 'staff_catering_1', companyId: 'company_aramco', staffId: 'tenant_2', workSiteId: 'site_1', collectionLocation: 'Work Site', diningAreaId: '', counterId: 'counter_3', scheduleIds: ['schedule_lunch'], categoryId: 'category_punjab', collectionLimit: 1, preorderEnabled: true, collectFromScheduleId: 'schedule_breakfast', collectToScheduleId: 'schedule_lunch', effectiveFrom: yesterday, effectiveTo: nextWeek, status: 'Active', startedAt: yesterday, endedAt: '' },
      { id: 'staff_catering_2', companyId: 'company_aramco', staffId: 'tenant_5', workSiteId: 'site_1', collectionLocation: 'Work Site', diningAreaId: '', counterId: 'counter_3', scheduleIds: ['schedule_lunch'], categoryId: 'category_kerala', collectionLimit: 1, preorderEnabled: false, collectFromScheduleId: '', collectToScheduleId: '', effectiveFrom: today, effectiveTo: nextWeek, status: 'Active', startedAt: today, endedAt: '' },
      { id: 'staff_catering_3', companyId: 'company_sabic', staffId: 'tenant_3', workSiteId: 'site_2', collectionLocation: 'Dining Area', diningAreaId: 'dining_east', counterId: '', scheduleIds: ['schedule_breakfast', 'schedule_dinner'], categoryId: 'category_kerala', collectionLimit: 1, preorderEnabled: false, collectFromScheduleId: '', collectToScheduleId: '', effectiveFrom: yesterday, effectiveTo: nextWeek, status: 'Active', startedAt: yesterday, endedAt: '' },
    ],
    demands: [
      { id: 'demand_1', date: tomorrow, kitchenId: 'kitchen_central', destinationType: 'Camp', destinationId: 'camp_a', scheduleId: 'schedule_breakfast', categoryId: 'category_kerala', expected: 120, preorder: 5, adjustment: 0, final: 125, status: 'Generated' },
      { id: 'demand_2', date: tomorrow, kitchenId: 'kitchen_central', destinationType: 'Camp', destinationId: 'camp_b', scheduleId: 'schedule_breakfast', categoryId: 'category_tamil', expected: 80, preorder: 0, adjustment: 0, final: 80, status: 'Generated' },
      { id: 'demand_3', date: tomorrow, kitchenId: 'kitchen_central', destinationType: 'Work Site', destinationId: 'site_1', scheduleId: 'schedule_lunch', categoryId: 'category_punjab', expected: 185, preorder: 14, adjustment: 0, final: 199, status: 'Draft' },
    ],
    kitchenOrders: [
      { id: 'order_1', code: 'KO-24071', date: tomorrow, kitchenId: 'kitchen_central', scheduleId: 'schedule_breakfast', destinationCount: 2, quantity: 205, status: 'Confirmed', updatedAt: stamp(now, 9, 12) },
      { id: 'order_2', code: 'KO-24072', date: tomorrow, kitchenId: 'kitchen_central', scheduleId: 'schedule_lunch', destinationCount: 1, quantity: 199, status: 'Sent', updatedAt: stamp(now, 9, 18) },
      { id: 'order_3', code: 'KO-24068', date: today, kitchenId: 'kitchen_east', scheduleId: 'schedule_dinner', destinationCount: 1, quantity: 94, status: 'Preparing', updatedAt: stamp(now, 10, 5) },
    ],
    dispatches: [
      { id: 'dispatch_1', code: 'DSP-18031', orderId: 'order_3', kitchenId: 'kitchen_east', destinationType: 'Camp', destinationId: 'camp_c', counterId: 'counter_3', scheduleId: 'schedule_dinner', categoryId: 'category_punjab', expected: 94, delivered: 94, accepted: 92, rejected: 2, rejectionReason: 'Damaged packaging', status: 'Received', receivedBy: 'Saleem Pasha', receivedAt: stamp(now, 16, 20) },
      { id: 'dispatch_2', code: 'DSP-18032', orderId: 'order_2', kitchenId: 'kitchen_central', destinationType: 'Work Site', destinationId: 'site_1', counterId: 'counter_3', scheduleId: 'schedule_lunch', categoryId: 'category_punjab', expected: 199, delivered: 0, accepted: 0, rejected: 0, rejectionReason: '', status: 'Ready', receivedBy: '', receivedAt: '' },
    ],
    preorderRules: [
      { id: 'preorder_rule_1', name: 'Breakfast Lunch Pickup', fromScheduleId: 'schedule_breakfast', toScheduleId: 'schedule_lunch', cutoffTime: '05:30', counterId: 'counter_3', companyIds: ['company_aramco'], grades: ['Skilled', 'Supervisor'], maxPerUser: 1, requiresApproval: true, status: 'Active' },
    ],
    preorderRequests: [
      { id: 'preorder_1', tenantId: 'tenant_2', date: today, fromScheduleId: 'schedule_breakfast', toScheduleId: 'schedule_lunch', categoryId: 'category_punjab', status: 'Approved', requestedAt: stamp(now, 5, 8) },
      { id: 'preorder_2', tenantId: 'tenant_5', date: today, fromScheduleId: 'schedule_breakfast', toScheduleId: 'schedule_lunch', categoryId: 'category_kerala', status: 'Pending', requestedAt: stamp(now, 5, 14) },
    ],
    wastage: [
      { id: 'wastage_1', date: today, counterId: 'counter_2', scheduleId: 'schedule_breakfast', categoryId: 'category_kerala', accepted: 125, served: 118, rejected: 2, remaining: 7, wastage: 9, wastagePercent: 7.2, reason: 'Late check-outs', remarks: 'Sealed packs retained for audit', proofName: 'breakfast-wastage.jpg', status: 'Pending Approval' },
      { id: 'wastage_2', date: yesterday, counterId: 'counter_3', scheduleId: 'schedule_lunch', categoryId: 'category_punjab', accepted: 198, served: 190, rejected: 0, remaining: 8, wastage: 8, wastagePercent: 4.04, reason: 'Lower attendance', remarks: '', proofName: '', status: 'Approved' },
    ],
    localServers: [
      { id: 'server_1', campId: 'camp_a', name: 'Central Camp Local Server', status: 'Healthy', lastDataset: stamp(now, 4, 0), lastSync: stamp(now, 10, 30), pendingLogs: 18, failedLogs: 0, activeTablets: 2, vpnStatus: 'Connected' },
      { id: 'server_2', campId: 'camp_b', name: 'East Camp Local Server', status: 'Warning', lastDataset: stamp(now, 4, 5), lastSync: stamp(now, 9, 42), pendingLogs: 63, failedLogs: 3, activeTablets: 1, vpnStatus: 'Connected' },
      { id: 'server_3', campId: 'camp_c', name: 'Industrial Village Server', status: 'Offline', lastDataset: stamp(now, 4, 2), lastSync: stamp(now, 6, 12), pendingLogs: 104, failedLogs: 12, activeTablets: 0, vpnStatus: 'Disconnected' },
    ],
    servingLogs: [
      { id: 'serving_1', tenantId: 'tenant_1', date: today, scheduleId: 'schedule_breakfast', categoryId: 'category_kerala', counterId: 'counter_2', staffId: 'staff_2', status: 'Collected', servedAt: stamp(now, 7, 12), synced: true },
      { id: 'serving_2', tenantId: 'tenant_2', date: today, scheduleId: 'schedule_breakfast', categoryId: 'category_punjab', counterId: 'counter_2', staffId: 'staff_2', status: 'Collected', servedAt: stamp(now, 7, 18), synced: true },
      { id: 'serving_3', tenantId: 'tenant_3', date: today, scheduleId: 'schedule_breakfast', categoryId: 'category_tamil', counterId: 'counter_2', staffId: 'staff_1', status: 'Collected', servedAt: stamp(now, 7, 25), synced: false },
    ],
  };
}

export function migrateCateringState(state, now = new Date()) {
  if (!state || typeof state !== 'object') return createCateringSeed(now);
  if (state.schemaVersion === CATERING_SCHEMA_VERSION) {
    return {
      ...state,
      staffWorkSiteAssignments: state.staffWorkSiteAssignments || [],
      companyStaffCateringAllocations: state.companyStaffCateringAllocations || [],
    };
  }
  if (state.schemaVersion === 1) {
    const seed = createCateringSeed(now);
    return {
      ...state,
      schemaVersion: CATERING_SCHEMA_VERSION,
      staffWorkSiteAssignments: state.staffWorkSiteAssignments || seed.staffWorkSiteAssignments,
      companyStaffCateringAllocations: state.companyStaffCateringAllocations || seed.companyStaffCateringAllocations,
      masters: {
        ...state.masters,
        tenants: (state.masters?.tenants || []).map((tenant) => {
          const enriched = seed.masters.tenants.find((item) => item.id === tenant.id);
          return { ...enriched, ...tenant };
        }),
      },
      workSites: (state.workSites || []).map((site) => {
        const enriched = seed.workSites.find((item) => item.id === site.id);
        return { ...enriched, ...site };
      }),
    };
  }
  return createCateringSeed(now);
}

export function loadCateringState(storage = globalThis.localStorage) {
  void storage;
  return {
    schemaVersion: 3, dataMode: 'Live API', masters: { camps: [], zones: [], companies: [], tenants: [] },
    workSites: [], staffWorkSiteAssignments: [], schedules: [], categories: [], grades: [], kitchens: [],
    kitchenManagers: [], diningAreas: [], counters: [], machines: [], counterStaff: [], tenantAllocations: [],
    companyAllocations: [], companyStaffCateringAllocations: [], demands: [], kitchenOrders: [], dispatches: [],
    preorderRules: [], preorderRequests: [], wastage: [], localServers: [], servingLogs: [],
  };
}

export function saveCateringState(state, storage = globalThis.localStorage) {
  void state;
  void storage;
}

export const getById = (state, entity, id) => state[entity]?.find((item) => item.id === id);

export const normalizeCompanyName = (value = '') => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function resolveCompanyFromUser(state, user = {}) {
  const rawCompanyId = user.company_id?._id || user.company_id?.id || user.company_id || user.companyId || user._id || user.id;
  const byId = rawCompanyId && state.masters.companies.find((company) => String(company.id) === String(rawCompanyId));
  if (byId) return byId;
  const userName = normalizeCompanyName(user.company_name || user.business_name || user.name || '');
  if (!userName) return null;
  return state.masters.companies.find((company) => normalizeCompanyName(company.name) === userName) || null;
}

export function companyProfileFromUser(user = {}) {
  const rawId = user.company_id?._id || user.company_id?.id || user.company_id || user.companyId || user._id || user.id;
  const name = user.company_name || user.business_name || user.name || 'Company';
  return { id: String(rawId || makeId('company')), name, email: user.email || '', source: 'company-portal' };
}

export function getCompanyTenants(state, companyId) {
  return state.masters.tenants.filter((tenant) => String(tenant.companyId) === String(companyId));
}

export function getCompanyCateringMetrics(state, companyId, date = dateOffset(new Date(), 0)) {
  const tenants = getCompanyTenants(state, companyId);
  const tenantIds = new Set(tenants.map((tenant) => tenant.id));
  const activeAllocations = state.companyStaffCateringAllocations.filter((item) => item.companyId === companyId && item.status === 'Active' && item.effectiveFrom <= date && (!item.effectiveTo || item.effectiveTo >= date));
  const logs = state.servingLogs.filter((item) => tenantIds.has(item.tenantId) && item.date === date && item.status === 'Collected');
  const expected = activeAllocations.reduce((sum, item) => sum + (item.scheduleIds?.length || 0) * Number(item.collectionLimit || 1), 0);
  const preorders = state.preorderRequests.filter((item) => tenantIds.has(item.tenantId) && item.date === date && !['Expired', 'Rejected'].includes(item.status)).length;
  return {
    activeWorkSites: state.workSites.filter((site) => site.companyId === companyId && site.status === 'Active').length,
    assignedStaff: new Set(state.staffWorkSiteAssignments.filter((item) => item.companyId === companyId && item.status === 1).map((item) => item.staffId)).size,
    activeEntitlements: activeAllocations.length,
    expectedPortions: expected,
    collected: logs.length,
    missed: Math.max(0, expected - logs.length),
    preorders,
    collectionRate: expected ? Math.round((logs.length / expected) * 100) : 0,
  };
}

export function validateCompanyWorkSite(state, record, ignoreId = record.id) {
  if (!record.companyId || !record.campId || !record.name?.trim() || !record.code?.trim() || !record.location?.trim()) return 'Company, camp, name, code, and location are required';
  const duplicate = state.workSites.find((site) => site.id !== ignoreId && site.companyId === record.companyId && site.code.toLowerCase() === record.code.toLowerCase());
  return duplicate ? 'Work-site code must be unique for this company' : '';
}

export function validateCompanyStaffAllocation(state, record) {
  if (!record.companyId || !record.staffIds?.length || !record.scheduleIds?.length || !record.categoryId || !record.effectiveFrom) return 'Staff, schedules, category, and effective-from date are required';
  if (record.staffIds.some((staffId) => !state.masters.tenants.some((tenant) => tenant.id === staffId && tenant.companyId === record.companyId))) return 'One or more selected staff do not belong to this company';
  if (record.collectionLocation === 'Dining Area' && !record.diningAreaId) return 'Dining area is required';
  if (record.collectionLocation === 'Work Site' && (!record.workSiteId || !record.counterId)) return 'Work site and its serving counter are required';
  if (record.collectionLocation === 'Work Site') {
    if (!state.workSites.some((item) => item.id === record.workSiteId && item.companyId === record.companyId && item.status === 'Active')) return 'Selected work site is not active for this company';
    const counter = state.counters.find((item) => item.id === record.counterId && item.workSiteId === record.workSiteId && item.status === 'Active');
    if (!counter) return 'Selected counter is not active for this work site';
    if (record.scheduleIds.some((id) => !counter.scheduleIds?.includes(id))) return 'One or more schedules are not served by the selected work-site counter';
    if (!counter.categoryIds?.includes(record.categoryId)) return 'Selected category is not served by the work-site counter';
  }
  if (record.collectionLocation === 'Dining Area') {
    const area = state.diningAreas.find((item) => item.id === record.diningAreaId && item.status === 'Active');
    if (!area) return 'Selected dining area is not active';
    if (record.scheduleIds.some((id) => !area.scheduleIds?.includes(id))) return 'One or more schedules are not served by the selected dining area';
    if (!area.categoryIds?.includes(record.categoryId)) return 'Selected category is not served by the dining area';
  }
  if (record.preorderEnabled && (!record.collectFromScheduleId || !record.collectToScheduleId)) return 'Preorder collect-from and collect-to schedules are required';
  if (record.preorderEnabled && record.collectFromScheduleId === record.collectToScheduleId) return 'Preorder collect-from and collect-to schedules must be different';
  return '';
}

export function parseStaffCSV(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];
    if (char === '"' && quoted && next === '"') { cell += '"'; index += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell.trim()); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = '';
    } else cell += char;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  if (!rows.length) return [];
  const headers = rows[0].map((header) => header.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
  return rows.slice(1).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index] || ''])));
}

export function validateRecord(state, entity, record, ignoreId = record.id) {
  const required = {
    schedules: ['name', 'startTime', 'endTime'],
    categories: ['name', 'group', 'foodType'],
    grades: ['name'],
    kitchens: ['name', 'code', 'address'],
    diningAreas: ['campId', 'zoneId', 'name', 'code'],
    counters: ['type', 'name', 'code', 'layer'],
    machines: ['machineId', 'name', 'counterId'],
    counterStaff: ['name', 'phone', 'email'],
  };
  const missing = (required[entity] || []).find((key) => !record[key]);
  if (missing) return `${missing} is required`;
  if (entity === 'schedules' && record.startTime >= record.endTime) return 'End time must be later than start time';
  if (entity === 'diningAreas') {
    const zone = state.masters.zones.find((z) => z.id === record.zoneId);
    if (!zone || zone.campId !== record.campId) return 'Selected zone does not belong to the selected camp';
    if (!record.layers?.length) return 'Select at least one verification layer';
  }
  if (entity === 'counters') {
    if (record.type === 'Dining Area' && !record.diningAreaId) return 'Dining area is required';
    if (record.type === 'Work Site' && !record.workSiteId) return 'Work site is required';
  }
  if (entity === 'kitchens' && record.status === 'Active') {
    if (!record.campIds?.length) return 'Assign at least one camp';
    if (!record.scheduleIds?.length) return 'Select at least one supported schedule';
    const overlapping = state.kitchens.find((item) => item.id !== ignoreId && item.status === 'Active'
      && item.scheduleIds?.some((id) => record.scheduleIds?.includes(id))
      && (item.campIds?.some((id) => record.campIds?.includes(id)) || item.workSiteIds?.some((id) => record.workSiteIds?.includes(id))));
    if (overlapping) return `An active kitchen assignment already covers one of these destinations and schedules (${overlapping.name})`;
  }
  if (entity === 'diningAreas') {
    if (!record.scheduleIds?.length) return 'Select at least one serving schedule';
    if (!record.categoryIds?.length) return 'Select at least one allowed category';
  }
  if (entity === 'counters') {
    if (!record.scheduleIds?.length) return 'Select at least one serving schedule';
    if (!record.categoryIds?.length) return 'Select at least one allowed category';
  }
  if (entity === 'tenantAllocations') {
    const duplicate = state.tenantAllocations.find((item) => item.id !== ignoreId && item.tenantId === record.tenantId && item.status === 'Active' && record.status === 'Active' && item.scheduleIds?.some((id) => record.scheduleIds?.includes(id)) && item.effectiveFrom <= (record.effectiveTo || '9999-12-31') && (item.effectiveTo || '9999-12-31') >= record.effectiveFrom);
    if (duplicate) return 'Tenant already has an overlapping active allocation for one or more schedules';
  }
  if (entity === 'preorderRequests') {
    const duplicate = state.preorderRequests.find((item) => item.id !== ignoreId && item.tenantId === record.tenantId && item.date === record.date && item.fromScheduleId === record.fromScheduleId && item.toScheduleId === record.toScheduleId);
    if (duplicate) return 'A matching preorder request already exists';
  }
  if (entity === 'preorderRules') {
    if (!record.name || !record.fromScheduleId || !record.toScheduleId || !record.counterId) return 'Rule name, schedules, and collection counter are required';
    if (record.fromScheduleId === record.toScheduleId) return 'Collect-from and collect-to schedules must be different';
    if (Number(record.maxPerUser) < 1) return 'Maximum preorder per user must be at least 1';
  }
  if (entity === 'servingLogs') {
    const allocation = state.tenantAllocations.find((item) => item.tenantId === record.tenantId && item.status === 'Active' && item.scheduleIds?.includes(record.scheduleId));
    const limit = allocation?.collectionLimit || 1;
    const served = state.servingLogs.filter((item) => item.id !== ignoreId && item.tenantId === record.tenantId && item.date === record.date && item.scheduleId === record.scheduleId && item.status === 'Collected').length;
    if (record.status === 'Collected' && served >= limit) return 'Collection limit has already been reached for this tenant and schedule';
  }
  if (entity === 'dispatches' && Number(record.rejected) > 0 && !record.rejectionReason?.trim()) return 'Rejection reason is required when quantity is rejected';
  return '';
}

export function canDeleteRecord(state, entity, id) {
  if (entity === 'workSites') {
    const used = state.counters.some((row) => row.workSiteId === id)
      || state.staffWorkSiteAssignments.some((row) => row.workSiteId === id)
      || state.companyStaffCateringAllocations.some((row) => row.workSiteId === id)
      || state.companyAllocations.some((row) => row.workSiteId === id);
    return used ? { allowed: false, reason: 'Work site is already used by staff, counters, or Catering allocations' } : { allowed: true };
  }
  if (entity === 'schedules') {
    const used = ['kitchens', 'diningAreas', 'counters', 'tenantAllocations', 'companyStaffCateringAllocations'].some((key) => state[key].some((row) => row.scheduleIds?.includes(id))) || state.demands.some((row) => row.scheduleId === id) || state.kitchenOrders.some((row) => row.scheduleId === id) || state.preorderRules.some((row) => row.fromScheduleId === id || row.toScheduleId === id);
    return used ? { allowed: false, reason: 'Schedule is already used by catering records' } : { allowed: true };
  }
  if (entity === 'categories') {
    const used = ['kitchens', 'diningAreas', 'counters'].some((key) => state[key].some((row) => row.categoryIds?.includes(id))) || state.tenantAllocations.some((row) => row.categoryId === id) || state.companyStaffCateringAllocations.some((row) => row.categoryId === id) || state.demands.some((row) => row.categoryId === id);
    return used ? { allowed: false, reason: 'Category is already used by catering records' } : { allowed: true };
  }
  return { allowed: true };
}

export function nextStatus(current, flow) {
  const index = flow.indexOf(current);
  return index >= 0 && index < flow.length - 1 ? flow[index + 1] : current;
}

export function calculateWastage({ accepted = 0, served = 0, rejected = 0 }) {
  const remaining = Math.max(0, Number(accepted) - Number(served));
  const wastage = remaining + Number(rejected);
  return { remaining, wastage, wastagePercent: Number(accepted) > 0 ? Number(((wastage / Number(accepted)) * 100).toFixed(2)) : 0 };
}

export function getDashboardMetrics(state, date = dateOffset(new Date(), 0)) {
  const todayLogs = state.servingLogs.filter((row) => row.date === date);
  const todayWastage = state.wastage.filter((row) => row.date === date);
  return {
    expectedMeals: state.demands.reduce((sum, row) => sum + Number(row.final || 0), 0),
    collectedMeals: todayLogs.length,
    activeKitchens: state.kitchens.filter((row) => row.status === 'Active').length,
    activeCamps: new Set(state.diningAreas.filter((row) => row.status === 'Active').map((row) => row.campId)).size,
    activeDiningAreas: state.diningAreas.filter((row) => row.status === 'Active').length,
    activeCounters: state.counters.filter((row) => row.status === 'Active').length,
    activeTablets: state.machines.filter((row) => row.status === 'Active').length,
    pendingKitchenOrders: state.kitchenOrders.filter((row) => !['Completed', 'Received'].includes(row.status)).length,
    pendingDispatches: state.dispatches.filter((row) => !['Completed', 'Received'].includes(row.status)).length,
    wastageToday: todayWastage.reduce((sum, row) => sum + Number(row.wastage || 0), 0),
    preordersToday: state.preorderRequests.filter((row) => row.date === date).length,
    syncHealth: `${state.localServers.filter((row) => row.status === 'Healthy').length}/${state.localServers.length}`,
  };
}

const csvCell = (value) => {
  const text = Array.isArray(value) ? value.join('; ') : value == null ? '' : String(value);
  return `"${text.replaceAll('"', '""')}"`;
};

export function toCSV(rows, columns) {
  const header = columns.map((column) => csvCell(column.label)).join(',');
  const body = rows.map((row) => columns.map((column) => csvCell(typeof column.value === 'function' ? column.value(row) : row[column.value || column.key])).join(',')).join('\n');
  return `${header}\n${body}`;
}

export function downloadText(filename, text, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(href);
}
