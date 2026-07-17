import { createAsyncThunk } from '@reduxjs/toolkit';
import { getRolesByEmail, signin, signout, getUserPermissions } from './authAPI';

export const fetchRoleByEmail = createAsyncThunk(
    'auth/fetchRoleByEmail',
    async (email, { rejectWithValue }) => {
        try {
            const data = await getRolesByEmail(email);
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || "Failed to fetch role";
            return rejectWithValue(message);
        }
    }
);

export const loginUser = createAsyncThunk(
    'auth/loginUser',
    async (credentials, { rejectWithValue }) => {
        try {
            const data = await signin(credentials);
            if (data?.user?.selectedClient?.membershipId) localStorage.setItem('selected_company_membership', data.user.selectedClient.membershipId);
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || "Failed to login";
            return rejectWithValue(message);
        }
    }
);

export const logoutUser = createAsyncThunk(
    'auth/logoutUser',
    async (_, { rejectWithValue }) => {
        try {
            const data = await signout();
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || "Failed to logout";
            return rejectWithValue(message);
        }
    }
);

export const fetchUserPermissions = createAsyncThunk(
    'auth/fetchUserPermissions',
    async (_, { rejectWithValue }) => {
        try {
            const data = await getUserPermissions();
            return data;
        } catch (error) {
            const message =
                error?.response?.data?.message || error.message || "Failed to fetch user permissions";
            return rejectWithValue(message);
        }
    }
);
