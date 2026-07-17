import { createSlice } from '@reduxjs/toolkit';
import { getTenants, getBlockedTenants, createTenant, editTenant, removeTenant, getTenantById, getBasicTenantById } from './tenantThunk';

const initialState = {
    tenants: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    total: 0,
    blockedTenants: [],
    blockedStatus: 'idle',
    blockedTotal: 0,
    currentTenant: null,
    currentTenantStatus: 'idle',
    currentTenantError: null,
    filters: {
        currentPage: 1,
        searchQuery: '',
        activeTab: 'all',
        filterSite: null,
        filterZone: null,
        filterBuilding: null,
        filterRoom: null,
        filterStatus: null,
        viewMode: 'list',
        sortField: 'createdAt',
        sortDir: 'desc',
    }
};

// Helper function to map backend tenant data to frontend format
export const mapTenantToFrontend = (t) => {
    // Determine the type
    let type = 'Individual';
    const rawType = t.type || t.business_type;
    if (rawType === 'company' || rawType === 'client' || rawType === 'Client') {
        type = 'Client';
    } else if (rawType) {
        // Capitalize the first letter if it's something else
        type = rawType.charAt(0).toUpperCase() + rawType.slice(1);
    } // default is Individual

    let name = t.name || t.full_name || 'Unknown';
    let allocated = false;
    
    if (t.allocation_status === true) {
        allocated = true;
    }

    let companyIdStr = '';
    let companyNameStr = '';

    if (t.company_id) {
        if (typeof t.company_id === 'object') {
            companyIdStr = t.company_id._id || t.company_id.id || '';
            companyNameStr = t.company_id.company_name || t.company_id.name || t.company_id.alias || '';
        } else {
            companyIdStr = t.company_id;
            companyNameStr = t.company_name || '';
        }
    }

    let businessName = companyNameStr || t.company_name || t.client_name || t.business_name || t.businessName || '';

    // Frontend expects tenant.name, tenant.businessName, tenant.type, tenant.phone, etc.
    return {
        ...t,
        id: t.id || t._id,
        name: name,
        email: t.email || '',
        phone: t.phone || '',
        gender: t.gender || '',
        businessName: businessName,
        client: t.client_name || t.client || '',
        company_id: companyIdStr || null,
        company_name: companyNameStr || t.company_name || '',
        type: type,
        image: t.user_image || t.avatar || null,
        user_image: t.user_image || t.avatar || null,
        allocated: allocated,
        contract_end_date: t.contract_end_date ? new Date(t.contract_end_date).toISOString().split('T')[0] : '',
        createdAt: t.createdAt ? new Date(t.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        // The locations can be empty if unallocated
        siteId: t.siteId || null,
        zoneId: t.zoneId || null,
        buildingId: t.buildingId || null,
        roomId: t.roomId || null,
        bedId: t.bedId || null,
        
        // Onboarding compliance fields
        first_name: t.first_name || '',
        last_name: t.last_name || '',
        nationality: t.nationality || '',
        dob: t.dob ? new Date(t.dob).toISOString().split('T')[0] : '',
        emergency_contact_name: t.emergency_contact_name || '',
        emergency_contact_phone: t.emergency_contact_phone || '',
        
        // Passport fields
        passport_no: t.passport_no || '',
        passport_country: t.passport_country || '',
        passport_issue_date: t.passport_issue_date ? new Date(t.passport_issue_date).toISOString().split('T')[0] : '',
        passport_expiry_date: t.passport_expiry_date ? new Date(t.passport_expiry_date).toISOString().split('T')[0] : '',
        passport_verification_status: t.passport_verification_status || 'Pending',
        passport_image: t.passport_image || '',

        // Document arrays
        government_ids: t.government_ids || [],
        visa_residency: t.visa_residency || [],
        documents: t.documents || [],
        activity_log: t.activity_log || [],

        // Compliance details & camp mapping
        camp_id: t.camp_id || null,
        compliance_score: t.compliance_score ?? 0,
        missing_docs_count: t.missing_docs_count ?? 0,
        expiring_docs_count: t.expiring_docs_count ?? 0,
        expired_docs_count: t.expired_docs_count ?? 0,
        missing_docs: t.missing_docs || [],
        passport_rejection_reason: t.passport_rejection_reason ?? null,
    };
};

const tenantSlice = createSlice({
    name: 'tenant',
    initialState,
    reducers: {
        clearTenantError: (state) => {
            state.error = null;
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = initialState.filters;
        }
    },
    extraReducers: (builder) => {
        builder
            // getTenants
            .addCase(getTenants.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(getTenants.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const isAppend = action.meta.arg?.append === true;
                
                let loadedTenants = [];
                let total = state.total || 0;

                // Handle un-wrapped backend response structure (response.data.data)
                if (action.payload?.tenants && Array.isArray(action.payload.tenants)) {
                    loadedTenants = action.payload.tenants;
                    total = action.payload.total || loadedTenants.length;
                } else if (action.payload?.items && Array.isArray(action.payload.items)) {
                    loadedTenants = action.payload.items;
                    total = action.payload.total || loadedTenants.length;
                } else if (Array.isArray(action.payload)) {
                    loadedTenants = action.payload;
                    total = loadedTenants.length;
                } else if (action.payload?.data && Array.isArray(action.payload.data)) {
                    loadedTenants = action.payload.data;
                    total = action.payload.total || action.payload.meta?.total || loadedTenants.length;
                }
                
                const mapped = loadedTenants.map(mapTenantToFrontend);
                if (isAppend) {
                    const existingIds = new Set(state.tenants.map(t => (t.id || t._id)?.toString()));
                    const newTenants = mapped.filter(t => !existingIds.has((t.id || t._id)?.toString()));
                    state.tenants = [...state.tenants, ...newTenants];
                } else {
                    state.tenants = mapped;
                }
                state.total = total;
            })
            .addCase(getTenants.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // getBlockedTenants
            .addCase(getBlockedTenants.pending, (state) => {
                state.blockedStatus = 'loading';
                state.error = null;
            })
            .addCase(getBlockedTenants.fulfilled, (state, action) => {
                state.blockedStatus = 'succeeded';
                const isAppend = action.meta.arg?.append === true;
                
                let loadedTenants = [];
                let total = state.blockedTotal || 0;

                // Handle un-wrapped backend response structure (response.data.data)
                if (action.payload?.tenants && Array.isArray(action.payload.tenants)) {
                    loadedTenants = action.payload.tenants;
                    total = action.payload.total || loadedTenants.length;
                } else if (action.payload?.items && Array.isArray(action.payload.items)) {
                    loadedTenants = action.payload.items;
                    total = action.payload.total || loadedTenants.length;
                } else if (Array.isArray(action.payload)) {
                    loadedTenants = action.payload;
                    total = loadedTenants.length;
                } else if (action.payload?.data && Array.isArray(action.payload.data)) {
                    loadedTenants = action.payload.data;
                    total = action.payload.total || action.payload.meta?.total || loadedTenants.length;
                }
                
                const mapped = loadedTenants.map(mapTenantToFrontend);
                if (isAppend) {
                    const existingIds = new Set(state.blockedTenants.map(t => (t.id || t._id)?.toString()));
                    const newTenants = mapped.filter(t => !existingIds.has((t.id || t._id)?.toString()));
                    state.blockedTenants = [...state.blockedTenants, ...newTenants];
                } else {
                    state.blockedTenants = mapped;
                }
                state.blockedTotal = total;
            })
            .addCase(getBlockedTenants.rejected, (state, action) => {
                state.blockedStatus = 'failed';
                state.error = action.payload;
            })
            // createTenant
            .addCase(createTenant.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(createTenant.fulfilled, (state, action) => {
                state.status = 'succeeded';
                
                let newTenant = action.payload?.data || action.payload;
                if (!newTenant) return;

                // Add to start of array
                state.tenants.unshift(mapTenantToFrontend(newTenant));
            })
            .addCase(createTenant.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // editTenant
            .addCase(editTenant.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(editTenant.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const newTenant = action.payload.data;
                const index = state.tenants.findIndex(t => t.id === action.payload.id || t._id === action.payload.id);
                if (index !== -1) {
                    if (newTenant && typeof newTenant === 'object' && Object.keys(newTenant).length > 2) {
                        state.tenants[index] = mapTenantToFrontend(newTenant);
                    } else {
                        state.tenants[index] = { ...state.tenants[index], ...newTenant };
                    }
                }
                if (state.currentTenant && (state.currentTenant.id === action.payload.id || state.currentTenant._id === action.payload.id)) {
                    if (newTenant && typeof newTenant === 'object' && Object.keys(newTenant).length > 2) {
                        state.currentTenant = mapTenantToFrontend(newTenant);
                    } else {
                        state.currentTenant = { ...state.currentTenant, ...newTenant };
                    }
                }
            })
            .addCase(editTenant.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // removeTenant
            .addCase(removeTenant.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(removeTenant.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.tenants = state.tenants.filter(t => t.id !== action.payload && t._id !== action.payload);
            })
            .addCase(removeTenant.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // getTenantById
            .addCase(getTenantById.pending, (state) => {
                state.currentTenantStatus = 'loading';
                state.currentTenantError = null;
            })
            .addCase(getTenantById.fulfilled, (state, action) => {
                state.currentTenantStatus = 'succeeded';
                const rawTenant = action.payload?.data || action.payload;
                state.currentTenant = mapTenantToFrontend(rawTenant);
            })
            .addCase(getTenantById.rejected, (state, action) => {
                state.currentTenantStatus = 'failed';
                state.currentTenantError = action.payload;
            })
            // getBasicTenantById
            .addCase(getBasicTenantById.pending, (state) => {
                state.currentTenantStatus = 'loading';
                state.currentTenantError = null;
            })
            .addCase(getBasicTenantById.fulfilled, (state, action) => {
                state.currentTenantStatus = 'succeeded';
                const rawTenant = action.payload?.data || action.payload;
                state.currentTenant = {
                    id: rawTenant.id || rawTenant._id,
                    name: rawTenant.name || '',
                    email: rawTenant.email || '',
                    phone: rawTenant.phone || '',
                    gender: rawTenant.gender || '',
                    company_id: rawTenant.company_id || null,
                    company_name: rawTenant.company_name || '',
                    client_name: rawTenant.client_name || '',
                    user_image: rawTenant.user_image || '',
                    createdAt: rawTenant.createdAt,
                    dob: rawTenant.dob,
                    country_id: rawTenant.country_id || null,
                    country_state: rawTenant.country_state || '',
                    employee_id: rawTenant.employee_id || '',
                };
            })
            .addCase(getBasicTenantById.rejected, (state, action) => {
                state.currentTenantStatus = 'failed';
                state.currentTenantError = action.payload;
            });
    },
});

export const { clearTenantError, setFilters, clearFilters } = tenantSlice.actions;
export { getTenants, getBlockedTenants, createTenant, editTenant, removeTenant, getTenantById, getBasicTenantById };
export default tenantSlice.reducer;
