import { createAsyncThunk } from '@reduxjs/toolkit';
import { getRooms, getRoomById, updateRoom as updateRoomAPI, createRoom as createRoomAPI } from './roomAPI';

export const fetchRooms = createAsyncThunk(
    'rooms/fetchRooms',
    async (params, { rejectWithValue }) => {
        try {

            const data = await getRooms(params);
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || "Failed to fetch rooms";
            return rejectWithValue(message);
        }
    }
);

export const updateRoom = createAsyncThunk(
    'rooms/updateRoom',
    async (formData, { rejectWithValue }) => {
        try {
            const data = await updateRoomAPI(formData);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to update room";
            return rejectWithValue(message);
        }
    }
);

export const createRoom = createAsyncThunk(
    'rooms/createRoom',
    async (formData, { rejectWithValue }) => {
        try {
            const data = await createRoomAPI(formData);
            return data;
        } catch (error) {
            const exactError = error.response?.data?.message || error.response?.data || "Server responded with an error";
            const message =
                error?.response?.data?.message ||
                error.message ||
                "Failed to create room";

            return rejectWithValue(message);
        }
    }
);

export const fetchRoomDetail = createAsyncThunk(
    'rooms/fetchRoomDetail',
    async (id, { rejectWithValue }) => {
        try {
            const data = await getRoomById(id);
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || "Failed to fetch room detail";
            return rejectWithValue(message);
        }
    }
);
