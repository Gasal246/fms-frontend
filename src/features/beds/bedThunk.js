import { createAsyncThunk } from '@reduxjs/toolkit';
import { getBeds, getBedById, updateBed as updateBedAPI, createBed as createBedAPI, deleteBed as deleteBedAPI } from './bedAPI';

export const fetchBeds = createAsyncThunk(
    'beds/fetchBeds',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getBeds(params);
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || "Failed to fetch beds";
            return rejectWithValue(message);
        }
    }
);

export const fetchBedDetail = createAsyncThunk(
    'beds/fetchBedDetail',
    async (id, { rejectWithValue }) => {
        try {
            const data = await getBedById(id);
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || "Failed to fetch bed detail";
            return rejectWithValue(message);
        }
    }
);

const _updateBed = createAsyncThunk(
    'beds/updateBed',
    async ({ id, formData }, { rejectWithValue }) => {
        try {
            const data = await updateBedAPI(id, formData);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to update bed";
            return rejectWithValue(message);
        }
    }
);

export const updateBed = (formData, id) => _updateBed({ id, formData });
updateBed.fulfilled = _updateBed.fulfilled;
updateBed.pending = _updateBed.pending;
updateBed.rejected = _updateBed.rejected;

export const createBed = createAsyncThunk(
    'beds/createBed',
    async (formData, { rejectWithValue }) => {
        try {
            const data = await createBedAPI(formData);
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error.message ||
                "Failed to create bed";

            return rejectWithValue(message);
        }
    }
);

export const deleteBed = createAsyncThunk(
    'beds/deleteBed',
    async (id, { rejectWithValue }) => {
        try {
            const data = await deleteBedAPI(id);
            return { id, message: data.message };
        } catch (error) {
            const message =
                error?.response?.data?.message ||
                error.message ||
                "Failed to delete bed";
            return rejectWithValue(message);
        }
    }
);
