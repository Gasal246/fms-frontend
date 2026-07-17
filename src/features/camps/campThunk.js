import { createAsyncThunk } from '@reduxjs/toolkit';
import { getCamps, getCampsOccupancy } from './campAPI';

export const fetchCamps = createAsyncThunk(
    'camps/fetchCamps',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getCamps(params);
            return data.data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch camps";
            return rejectWithValue(message);
        }
    }
);

export const fetchCampsOccupancy = createAsyncThunk(
    'camps/fetchCampsOccupancy',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getCampsOccupancy(params);
            return data.data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch camp occupancy";
            return rejectWithValue(message);
        }
    }
);
