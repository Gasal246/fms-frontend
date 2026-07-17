import { createAsyncThunk } from '@reduxjs/toolkit';
import { getBuildings, getBuildingsOccupancySummary } from './buildingAPI';

export const fetchBuildings = createAsyncThunk(
    'buildings/fetchBuildings',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getBuildings(params);
            return data; // Return data.data to match the format of other slices
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch buildings";
            return rejectWithValue(message);
        }
    }
);

// Lightweight fetch for populating filter dropdowns
export const fetchBuildingsList = createAsyncThunk(
    'buildings/fetchBuildingsList',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getBuildings(params);
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error.message ||
                "Failed to fetch buildings list";

            return rejectWithValue(message);
        }
    }
);

// Fetch aggregated occupancy summary (dashboard)
export const fetchBuildingsSummary = createAsyncThunk(
    'buildings/fetchBuildingsSummary',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getBuildingsOccupancySummary(params);
            return data.data;
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error.message ||
                "Failed to fetch buildings summary";

            return rejectWithValue(message);
        }
    }
);