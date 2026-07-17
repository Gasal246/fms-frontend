import { createAsyncThunk } from '@reduxjs/toolkit';
import { getStatuses } from './statusAPI';

export const fetchStatuses = createAsyncThunk(
    'statuses/fetchStatuses',
    async (_, { rejectWithValue }) => {
        try {
            const data = await getStatuses();
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch statuses";
            return rejectWithValue(message);
        }
    }
);
