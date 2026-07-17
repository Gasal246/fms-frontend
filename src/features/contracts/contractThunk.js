import { createAsyncThunk } from '@reduxjs/toolkit';
import * as contractAPI from './contractAPI';

export const getContracts = createAsyncThunk(
    'contracts/getContracts',
    async (params, { rejectWithValue }) => {
        try {
            return await contractAPI.fetchContracts(params);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to fetch contracts');
        }
    }
);

export const getContractById = createAsyncThunk(
    'contracts/getContractById',
    async (id, { rejectWithValue }) => {
        try {
            return await contractAPI.fetchContractById(id);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to fetch contract details');
        }
    }
);

export const createContract = createAsyncThunk(
    'contracts/createContract',
    async (data, { rejectWithValue }) => {
        try {
            return await contractAPI.createContractApi(data);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to create contract');
        }
    }
);

export const editContract = createAsyncThunk(
    'contracts/editContract',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            const response = await contractAPI.updateContractApi(id, data);
            return { id, data: response };
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to update contract');
        }
    }
);

export const removeContract = createAsyncThunk(
    'contracts/removeContract',
    async (id, { rejectWithValue }) => {
        try {
            await contractAPI.deleteContractApi(id);
            return id;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to delete contract');
        }
    }
);

export const getContractOccupancy = createAsyncThunk(
    'contracts/getContractOccupancy',
    async (id, { rejectWithValue }) => {
        try {
            return await contractAPI.fetchContractOccupancySummary(id);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to fetch occupancy summary');
        }
    }
);

export const getContractAllocations = createAsyncThunk(
    'contracts/getContractAllocations',
    async (id, { rejectWithValue }) => {
        try {
            return await contractAPI.fetchContractAllocationsApi(id);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to fetch allocations');
        }
    }
);

export const createContractAllocation = createAsyncThunk(
    'contracts/createContractAllocation',
    async (data, { rejectWithValue }) => {
        try {
            return await contractAPI.createAllocationApi(data);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to create allocation');
        }
    }
);

export const updateContractAllocation = createAsyncThunk(
    'contracts/updateContractAllocation',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            return await contractAPI.updateAllocationApi(id, data);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to update allocation');
        }
    }
);

export const removeContractAllocation = createAsyncThunk(
    'contracts/removeContractAllocation',
    async (id, { rejectWithValue }) => {
        try {
            await contractAPI.deleteAllocationApi(id);
            return id;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to delete allocation');
        }
    }
);

export const getContractDocuments = createAsyncThunk(
    'contracts/getContractDocuments',
    async (contractId, { rejectWithValue }) => {
        try {
            return await contractAPI.fetchContractDocumentsApi({ owner_type: 'contract', owner_id: contractId });
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to fetch documents');
        }
    }
);

export const uploadContractDocument = createAsyncThunk(
    'contracts/uploadContractDocument',
    async ({ contractId, formData }, { rejectWithValue }) => {
        try {
            if (!formData.has('owner_type')) {
                formData.append('owner_type', 'contract');
            }
            if (!formData.has('owner_id')) {
                formData.append('owner_id', contractId);
            }
            return await contractAPI.uploadContractDocumentApi(formData);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to upload document');
        }
    }
);

export const removeContractDocument = createAsyncThunk(
    'contracts/removeContractDocument',
    async (id, { rejectWithValue }) => {
        try {
            await contractAPI.requestDeleteDocumentApi(id, 'Deleted from contract details');
            return id;
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to request document deletion');
        }
    }
);

export const renewContract = createAsyncThunk(
    'contracts/renewContract',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            return await contractAPI.renewContractApi(id, data);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to renew contract');
        }
    }
);

export const extendContract = createAsyncThunk(
    'contracts/extendContract',
    async ({ id, data }, { rejectWithValue }) => {
        try {
            return await contractAPI.extendContractApi(id, data);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to extend contract');
        }
    }
);

export const getContractExtensions = createAsyncThunk(
    'contracts/getContractExtensions',
    async (id, { rejectWithValue }) => {
        try {
            return await contractAPI.fetchContractExtensionsApi(id);
        } catch (error) {
            return rejectWithValue(error.response?.data?.message || error.message || 'Failed to fetch contract extensions');
        }
    }
);
