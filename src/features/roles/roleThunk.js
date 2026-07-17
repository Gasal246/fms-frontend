import { createAsyncThunk } from '@reduxjs/toolkit';
import { getRoles, createRole, updateRole, deleteRole, assignPermissionsToRole } from './roleAPI';

export const fetchRoles = createAsyncThunk(
    'roles/fetchRoles',
    async (_, { rejectWithValue }) => {
        try {
            const data = await getRoles();
            return data;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const addRole = createAsyncThunk(
    'roles/addRole',
    async (formData, { rejectWithValue }) => {
        try {
            const data = await createRole(formData);
            return data;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const editRole = createAsyncThunk(
    'roles/editRole',
    async (formData, { rejectWithValue }) => {
        try {
            const data = await updateRole(formData);
            return data;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const removeRole = createAsyncThunk(
    'roles/removeRole',
    async (id, { rejectWithValue }) => {
        try {
            await deleteRole(id);
            return id;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const updateRolePermissions = createAsyncThunk(
    'roles/updateRolePermissions',
    async ({ roleId, permissionIds }, { rejectWithValue }) => {
        try {
            const data = await assignPermissionsToRole(roleId, permissionIds);
            return { roleId, permissions: permissionIds };
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);
