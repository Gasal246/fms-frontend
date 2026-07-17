import { createSlice } from '@reduxjs/toolkit';
import { checkInUser, checkOutUser, fetchAttendance, fetchUserSummary } from './attendanceThunk';

const initialState = {
    records: [],
    // Separate buckets so switching tabs doesn't corrupt stats cards
    tenantRecords: [],
    staffRecords: [],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    loading: false,
    error: null,
    
    // For single user summary
    userSummary: null,
    summaryLoading: false,
    summaryError: null,
    
    // Actions loading state
    actionLoading: false,
    actionError: null,
};

const attendanceSlice = createSlice({
    name: 'attendance',
    initialState,
    reducers: {
        clearAttendanceErrors: (state) => {
            state.error = null;
            state.actionError = null;
            state.summaryError = null;
        },
        clearUserSummary: (state) => {
            state.userSummary = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // fetchAttendance
            .addCase(fetchAttendance.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAttendance.fulfilled, (state, action) => {
                state.loading = false;
                const items = action.payload.items || [];
                state.records = items;
                state.total = action.payload.total || 0;
                state.page = action.payload.page || 1;
                state.limit = action.payload.limit || 10;
                state.totalPages = action.payload.totalPages || 1;

                // Store records in the correct bucket based on user_type
                const userType = action.meta?.arg?.user_type;
                if (userType === 'tenant') {
                    state.tenantRecords = items;
                } else if (userType === 'staff') {
                    state.staffRecords = items;
                }
            })
            .addCase(fetchAttendance.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            })
            
            // fetchUserSummary
            .addCase(fetchUserSummary.pending, (state) => {
                state.summaryLoading = true;
                state.summaryError = null;
            })
            .addCase(fetchUserSummary.fulfilled, (state, action) => {
                state.summaryLoading = false;
                state.userSummary = action.payload;
            })
            .addCase(fetchUserSummary.rejected, (state, action) => {
                state.summaryLoading = false;
                state.summaryError = action.payload;
            })
            
            // checkInUser
            .addCase(checkInUser.pending, (state) => {
                state.actionLoading = true;
                state.actionError = null;
            })
            .addCase(checkInUser.fulfilled, (state) => {
                state.actionLoading = false;
            })
            .addCase(checkInUser.rejected, (state, action) => {
                state.actionLoading = false;
                state.actionError = action.payload;
            })
            
            // checkOutUser
            .addCase(checkOutUser.pending, (state) => {
                state.actionLoading = true;
                state.actionError = null;
            })
            .addCase(checkOutUser.fulfilled, (state) => {
                state.actionLoading = false;
            })
            .addCase(checkOutUser.rejected, (state, action) => {
                state.actionLoading = false;
                state.actionError = action.payload;
            });
    }
});

export const { clearAttendanceErrors, clearUserSummary } = attendanceSlice.actions;
export default attendanceSlice.reducer;
