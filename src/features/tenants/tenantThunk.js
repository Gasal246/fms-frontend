import { createAsyncThunk } from '@reduxjs/toolkit';
import { fetchTenants, registerTenant, updateTenantApi, deleteTenantApi, fetchTenantById, fetchBasicTenantById } from './tenantAPI';

export const getTenants = createAsyncThunk(
    'tenant/getTenants',
    async (params, { rejectWithValue }) => {
        try {
            const data = await fetchTenants(params);
            return data;

        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch tenants";
            return rejectWithValue(message);
        }
    }
);

export const getBlockedTenants = createAsyncThunk(
    'tenant/getBlockedTenants',
    async (params, { rejectWithValue }) => {
        try {
            const data = await fetchTenants(params);
            return data;

        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch blocked tenants";
            return rejectWithValue(message);
        }
    }
);

export const createTenant = createAsyncThunk(
    'tenant/createTenant',
    async (tenantData, { rejectWithValue }) => {
        try {
            const data = await registerTenant(tenantData);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to register tenant";
            return rejectWithValue(message);
        }
    }
);

export const editTenant = createAsyncThunk(
    'tenant/editTenant',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const responseData = await updateTenantApi(id, data);
            return { id, data: responseData?.data || responseData };
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to update tenant";
            return rejectWithValue(message);
        }
    }
);

export const removeTenant = createAsyncThunk(
    'tenant/removeTenant',
    async (id, { rejectWithValue }) => {
        try {
            await deleteTenantApi(id);
            return id;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to delete tenant";
            return rejectWithValue(message);
        }
    }
);

export const getTenantById = createAsyncThunk(
    'tenant/getTenantById',
    async (id, { rejectWithValue }) => {
        try {
            const data = await fetchTenantById(id);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch tenant details";
            return rejectWithValue(message);
        }
    }
);

export const getBasicTenantById = createAsyncThunk(
    'tenant/getBasicTenantById',
    async (id, { rejectWithValue }) => {
        try {
            const data = await fetchBasicTenantById(id);
            return data;
        } catch (error) {
            const message = error?.response?.data?.message || error.message || "Failed to fetch basic tenant details";
            return rejectWithValue(message);
        }
    }
);
