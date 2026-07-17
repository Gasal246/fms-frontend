import { createAsyncThunk } from '@reduxjs/toolkit';
import { getDashboardSummary as fetchSummaryAPI } from './dashboardAPI';

export const fetchDashboardSummary = createAsyncThunk(
    'dashboard/fetchDashboardSummary',
    async (params, { rejectWithValue }) => {
        try {
            const data = await fetchSummaryAPI(params);
            return data.data; // The API JSON is { success: true, data: { ... } }
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message || 'Failed to fetch dashboard summary'
            );
        }
    }
);
