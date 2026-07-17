import { createAsyncThunk } from '@reduxjs/toolkit';
import { getUserProfile } from './userAPI';

export const fetchUserProfile = createAsyncThunk(
    'user/fetchUserProfile',
    async (_, { rejectWithValue }) => {
        try {
            const data = await getUserProfile();
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || 'Failed to fetch profile';
            return rejectWithValue(message);
        }
    },
    {
        condition: (_, { getState }) => {
            const { user } = getState();
            if (user.profile || user.status === 'loading') {
                return false;
            }
        }
    }
);
