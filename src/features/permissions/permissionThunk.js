import { createAsyncThunk } from '@reduxjs/toolkit';
import { getPermissions, createPermission, updatePermission, deletePermission } from './permissionAPI';

export const fetchPermissions = createAsyncThunk(
    'permissions/fetchPermissions',
    async (_, { rejectWithValue }) => {
        try {
            const data = await getPermissions();
            return data;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const addPermission = createAsyncThunk(
    'permissions/addPermission',
    async (formData, { rejectWithValue }) => {
        try {
            const data = await createPermission(formData);
            return data;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const editPermission = createAsyncThunk(
    'permissions/editPermission',
    async (formData, { rejectWithValue }) => {
        try {
            const data = await updatePermission(formData);
            return data;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const removePermission = createAsyncThunk(
    'permissions/removePermission',
    async (id, { rejectWithValue }) => {
        try {
            await deletePermission(id);
            return id;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);
