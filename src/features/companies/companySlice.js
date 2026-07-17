import { createSlice } from '@reduxjs/toolkit';
import {
    getCompanies, createCompany, editCompany, removeCompany,
    getCompanyRooms, getCompanyTenants, getCompanyBedHistory, getCompanyAttendanceHistory,
    getCompanyById,
} from './companyThunk';

const mapCompany = (c) => ({
    ...c,
    id: c.id || c._id,
    name: c.company_name || c.name || 'Unknown',
    alias: c.alias || '',
    code: c.company_code || c.code || '',
    email: c.email || '',
    phone: c.phone || '',
    contactPerson: c.contact_person || '',
    address: c.address || '',
    city: c.city || '',
    employeeCount: c.employee_count || 0,
    status: c.status,
    createdAt: c.createdAt ? new Date(c.createdAt).toISOString().split('T')[0] : '',
});

const initialState = {
    companies: [],
    total: 0,
    status: 'idle',
    error: null,
    // Company-specific sub-views
    companyRooms: [],
    companyRoomsStatus: 'idle',
    companyTenants: [],
    companyTenantsTotal: 0,
    companyTenantsStatus: 'idle',
    bedHistory: [],
    bedHistoryStatus: 'idle',
    attendanceHistory: [],
    attendanceHistoryStatus: 'idle',
    currentCompany: null,
};

const companySlice = createSlice({
    name: 'companies',
    initialState,
    reducers: {
        clearCompanyError: (state) => { state.error = null; },
        clearCompanySubViews: (state) => {
            state.companyRooms = [];
            state.companyTenants = [];
            state.bedHistory = [];
            state.attendanceHistory = [];
        },
    },
    extraReducers: (builder) => {
        builder
            // ── getCompanies ─────────────────────────────────────────────
            .addCase(getCompanies.pending, (state) => { state.status = 'loading'; state.error = null; })
            .addCase(getCompanies.fulfilled, (state, action) => {
                state.status = 'succeeded';
                let items = [];
                let total = 0;
                const p = action.payload;
                if (p?.companies && Array.isArray(p.companies)) { items = p.companies; total = p.total || items.length; }
                else if (p?.items && Array.isArray(p.items)) { items = p.items; total = p.total || items.length; }
                else if (Array.isArray(p)) { items = p; total = p.length; }
                else if (p?.data && Array.isArray(p.data)) { items = p.data; total = p.total || items.length; }
                state.companies = items.map(mapCompany);
                state.total = total;
            })
            .addCase(getCompanies.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })

            // ── getCompanyById ───────────────────────────────────────────
            .addCase(getCompanyById.pending, (state) => { state.status = 'loading'; state.error = null; })
            .addCase(getCompanyById.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const companyData = action.payload?.data || action.payload;
                if (companyData) {
                    state.currentCompany = mapCompany(companyData);
                }
            })
            .addCase(getCompanyById.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })

            // ── createCompany ────────────────────────────────────────────
            .addCase(createCompany.pending, (state) => { state.status = 'loading'; })
            .addCase(createCompany.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const c = action.payload?.data || action.payload;
                if (c) state.companies.unshift(mapCompany(c));
                state.total += 1;
            })
            .addCase(createCompany.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })

            // ── editCompany ──────────────────────────────────────────────
            .addCase(editCompany.pending, (state) => { state.status = 'loading'; })
            .addCase(editCompany.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const { id, data } = action.payload;
                const idx = state.companies.findIndex(c => c.id === id || c._id === id);
                if (idx !== -1 && data) state.companies[idx] = mapCompany({ ...state.companies[idx], ...data });
            })
            .addCase(editCompany.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })

            // ── removeCompany ────────────────────────────────────────────
            .addCase(removeCompany.pending, (state) => { state.status = 'loading'; })
            .addCase(removeCompany.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.companies = state.companies.filter(c => c.id !== action.payload && c._id !== action.payload);
                state.total = Math.max(0, state.total - 1);
            })
            .addCase(removeCompany.rejected, (state, action) => { state.status = 'failed'; state.error = action.payload; })

            // ── companyRooms ─────────────────────────────────────────────
            .addCase(getCompanyRooms.pending, (state) => { state.companyRoomsStatus = 'loading'; })
            .addCase(getCompanyRooms.fulfilled, (state, action) => {
                state.companyRoomsStatus = 'succeeded';
                const p = action.payload;
                state.companyRooms = Array.isArray(p) ? p : (p?.rooms || p?.data || p?.items || []);
            })
            .addCase(getCompanyRooms.rejected, (state) => { state.companyRoomsStatus = 'failed'; })

            // ── companyTenants ───────────────────────────────────────────
            .addCase(getCompanyTenants.pending, (state) => { state.companyTenantsStatus = 'loading'; })
            .addCase(getCompanyTenants.fulfilled, (state, action) => {
                state.companyTenantsStatus = 'succeeded';
                const p = action.payload;
                const isFirstPage = !action.meta.arg.params?.page || action.meta.arg.params.page === 1;

                let newItems = [];
                let total = 0;
                if (p?.tenants && Array.isArray(p.tenants)) { newItems = p.tenants; total = p.total || p.tenants.length; }
                else if (Array.isArray(p)) { newItems = p; total = p.length; }
                else if (p?.data && Array.isArray(p.data)) { newItems = p.data; total = p.total || p.data.length; }
                else if (p?.items && Array.isArray(p.items)) { newItems = p.items; total = p.total || p.items.length; }

                if (isFirstPage) {
                    state.companyTenants = newItems;
                } else {
                    const existingIds = new Set(state.companyTenants.map(t => t.id || t._id));
                    const uniqueNewItems = newItems.filter(t => !existingIds.has(t.id || t._id));
                    state.companyTenants = [...state.companyTenants, ...uniqueNewItems];
                }
                state.companyTenantsTotal = total;
            })
            .addCase(getCompanyTenants.rejected, (state) => { state.companyTenantsStatus = 'failed'; })

            // ── bedHistory ───────────────────────────────────────────────
            .addCase(getCompanyBedHistory.pending, (state) => { state.bedHistoryStatus = 'loading'; })
            .addCase(getCompanyBedHistory.fulfilled, (state, action) => {
                state.bedHistoryStatus = 'succeeded';
                const p = action.payload;
                state.bedHistory = Array.isArray(p) ? p : (p?.history || p?.data || p?.items || []);
            })
            .addCase(getCompanyBedHistory.rejected, (state) => { state.bedHistoryStatus = 'failed'; })

            // ── attendanceHistory ────────────────────────────────────────
            .addCase(getCompanyAttendanceHistory.pending, (state) => { state.attendanceHistoryStatus = 'loading'; })
            .addCase(getCompanyAttendanceHistory.fulfilled, (state, action) => {
                state.attendanceHistoryStatus = 'succeeded';
                const p = action.payload;
                state.attendanceHistory = Array.isArray(p) ? p : (p?.records || p?.data || p?.items || []);
            })
            .addCase(getCompanyAttendanceHistory.rejected, (state) => { state.attendanceHistoryStatus = 'failed'; })

    },
});

export const { clearCompanyError, clearCompanySubViews } = companySlice.actions;
export default companySlice.reducer;
