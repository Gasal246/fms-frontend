import { createAsyncThunk } from '@reduxjs/toolkit';
import { checkInAPI, checkOutAPI, getAttendanceAPI, getUserSummaryAPI } from './attendanceAPI';

export const checkInUser = createAsyncThunk(
    'attendance/checkIn',
    async (data, { rejectWithValue }) => {
        try {
            const response = await checkInAPI(data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Check-in failed');
        }
    }
);

export const checkOutUser = createAsyncThunk(
    'attendance/checkOut',
    async (data, { rejectWithValue }) => {
        try {
            const response = await checkOutAPI(data);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Check-out failed');
        }
    }
);

export const fetchAttendance = createAsyncThunk(
    'attendance/fetchAll',
    async (params, { rejectWithValue }) => {
        try {
            const response = await getAttendanceAPI(params);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch attendance');
        }
    }
);

export const fetchUserSummary = createAsyncThunk(
    'attendance/fetchUserSummary',
    async ({ user_id, date }, { rejectWithValue }) => {
        try {
            const response = await getUserSummaryAPI(user_id, date);
            return response.data;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || 'Failed to fetch user summary');
        }
    }
);
