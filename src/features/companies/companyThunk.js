import { createAsyncThunk } from '@reduxjs/toolkit';
import {
    fetchCompanies,
    fetchCompanyById,
    registerCompany,
    updateCompanyApi,
    deleteCompanyApi,
    assignToCompany,
    unassignFromCompany,
    fetchCompanyRooms,
    fetchCompanyTenants,
    fetchBedHistory,
    fetchTenantAttendance,
} from './companyAPI';

export const getCompanies = createAsyncThunk(
    'companies/getCompanies',
    async (params, { rejectWithValue }) => {
        try {
            return await fetchCompanies(params);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);
export const getCompanyById = createAsyncThunk(
    'companies/getCompanyById',
    async (id, { rejectWithValue }) => {
        try {
            return await fetchCompanyById(id);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const createCompany = createAsyncThunk(
    'companies/createCompany',
    async (data, { rejectWithValue }) => {
        try {
            return await registerCompany(data);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const editCompany = createAsyncThunk(
    'companies/editCompany',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const res = await updateCompanyApi(id, data);
            return { id, data: res?.data || res };
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const removeCompany = createAsyncThunk(
    'companies/removeCompany',
    async (id, { rejectWithValue }) => {
        try {
            await deleteCompanyApi(id);
            return id;
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const assignToCompanyThunk = createAsyncThunk(
    'companies/assignToCompany',
    async ({ companyId, data }, { rejectWithValue }) => {
        try {
            return await assignToCompany(companyId, data);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const unassignFromCompanyThunk = createAsyncThunk(
    'companies/unassignFromCompany',
    async ({ companyId, data }, { rejectWithValue }) => {
        try {
            return await unassignFromCompany(companyId, data);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const getCompanyRooms = createAsyncThunk(
    'companies/getCompanyRooms',
    async ({ companyId, params }, { rejectWithValue }) => {
        try {
            return await fetchCompanyRooms(companyId, params);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const getCompanyTenants = createAsyncThunk(
    'companies/getCompanyTenants',
    async ({ companyId, params }, { rejectWithValue }) => {
        try {
            return await fetchCompanyTenants(companyId, params);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const getCompanyBedHistory = createAsyncThunk(
    'companies/getBedHistory',
    async (params, { rejectWithValue }) => {
        try {
            return await fetchBedHistory(params);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);

export const getCompanyAttendanceHistory = createAsyncThunk(
    'companies/getAttendanceHistory',
    async (params, { rejectWithValue }) => {
        try {
            return await fetchTenantAttendance(params);
        } catch (error) {
            return rejectWithValue(error?.response?.data?.message || error.message);
        }
    }
);
