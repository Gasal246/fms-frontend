import { createAsyncThunk } from '@reduxjs/toolkit';
import { getZones } from './zoneAPI';

export const fetchZones = createAsyncThunk(
    'zones/fetchZones',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getZones(params);
            return data;

        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch zones";
            return rejectWithValue(message);
        }
    }
);
