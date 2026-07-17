import { createAsyncThunk } from '@reduxjs/toolkit';
import { getCountryStates, createCountryState, deleteCountryState } from './countryStatesAPI';

export const fetchCountryStates = createAsyncThunk(
    'countryStates/fetchCountryStates',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getCountryStates(params);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch country states";
            return rejectWithValue(message);
        }
    }
);

export const addCountryState = createAsyncThunk(
    'countryStates/addCountryState',
    async (formData, { rejectWithValue }) => {
        try {
            const data = await createCountryState(formData);
            return data.countryState;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to create country state";
            return rejectWithValue(message);
        }
    }
);

export const removeCountryState = createAsyncThunk(
    'countryStates/removeCountryState',
    async (id, { rejectWithValue }) => {
        try {
            await deleteCountryState(id);
            return id;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to delete country state";
            return rejectWithValue(message);
        }
    }
);
