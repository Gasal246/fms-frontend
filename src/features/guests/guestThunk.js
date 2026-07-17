import { createAsyncThunk } from '@reduxjs/toolkit';
import { getGuests, fetchGuestById, createGuestApi, updateGuestApi, deleteGuestApi } from './guestAPI';

export const fetchGuests = createAsyncThunk(
    'guests/fetchGuests',
    async (params, { rejectWithValue }) => {
        try {
            const data = await getGuests(params);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch guests";
            return rejectWithValue(message);
        }
    }
);

export const getGuestDetail = createAsyncThunk(
    'guests/getGuestDetail',
    async (id, { rejectWithValue }) => {
        try {
            const data = await fetchGuestById(id);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch guest details";
            return rejectWithValue(message);
        }
    }
);

export const createGuest = createAsyncThunk(
    'guests/createGuest',
    async (guestData, { rejectWithValue }) => {
        try {
            const data = await createGuestApi(guestData);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to create guest";
            return rejectWithValue(message);
        }
    }
);

export const editGuest = createAsyncThunk(
    'guests/editGuest',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const responseData = await updateGuestApi(id, data);
            return responseData;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to update guest";
            return rejectWithValue(message);
        }
    }
);

export const removeGuest = createAsyncThunk(
    'guests/removeGuest',
    async (id, { rejectWithValue }) => {
        try {
            await deleteGuestApi(id);
            return id;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to delete guest";
            return rejectWithValue(message);
        }
    }
);
