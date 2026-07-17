import axiosInstance from '../../services/axiosInstance';

// ── Contracts API ────────────────────────────────────────────────────────────
export const fetchContracts = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get('/contracts', { params: cleanParams });
    return response.data?.data ?? response.data;
};

export const fetchContractById = async (id) => {
    const response = await axiosInstance.get(`/contracts/${id}`);
    return response.data?.data ?? response.data;
};

export const createContractApi = async (data) => {
    const response = await axiosInstance.post('/contracts', data);
    return response.data?.data ?? response.data;
};

export const updateContractApi = async (id, data) => {
    const response = await axiosInstance.put(`/contracts/${id}`, data);
    return response.data?.data ?? response.data;
};

export const deleteContractApi = async (id) => {
    const response = await axiosInstance.delete(`/contracts/${id}`);
    return response.data?.data ?? response.data;
};

export const fetchContractOccupancySummary = async (id) => {
    const response = await axiosInstance.get(`/contracts/${id}/occupancy-summary`);
    return response.data?.data ?? response.data;
};

export const fetchContractAllocationsApi = async (id) => {
    const response = await axiosInstance.get(`/contracts/${id}/allocations`);
    return response.data?.data ?? response.data;
};

export const fetchContractTerminationDetailsApi = async (id) => {
    const response = await axiosInstance.get(`/contracts/${id}/termination`);
    return response.data?.data ?? response.data;
};

// ── Allocations API ──────────────────────────────────────────────────────────
export const createAllocationApi = async (data) => {
    const response = await axiosInstance.post('/contract-allocations', data);
    return response.data?.data ?? response.data;
};

export const updateAllocationApi = async (id, data) => {
    const response = await axiosInstance.put(`/contract-allocations/${id}`, data);
    return response.data?.data ?? response.data;
};

export const deleteAllocationApi = async (id) => {
    const response = await axiosInstance.delete(`/contract-allocations/${id}`);
    return response.data?.data ?? response.data;
};

// ── Commercial Amendments ───────────────────────────────────────────────────
export const amendContractApi = async (id, data) => {
    const response = await axiosInstance.post(`/contracts/${id}/amend`, data);
    return response.data?.data ?? response.data;
};

// ── Contract Renewal ────────────────────────────────────────────────────────
export const renewContractApi = async (id, data) => {
    const response = await axiosInstance.post(`/contracts/${id}/renew`, data);
    return response.data?.data ?? response.data;
};

// ── Segregated Documents & Approval Flows API ────────────────────────────────
export const fetchContractDocumentsApi = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get('/contract-documents', { params: cleanParams });
    return response.data?.data ?? response.data;
};

export const fetchContractDocumentByIdApi = async (id) => {
    const response = await axiosInstance.get(`/contract-documents/${id}`);
    return response.data?.data ?? response.data;
};

export const uploadContractDocumentApi = async (formData) => {
    const response = await axiosInstance.post('/contract-documents', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data?.data ?? response.data;
};

export const requestUpdateDocumentApi = async (id, formData) => {
    const response = await axiosInstance.post(`/contract-documents/${id}/update`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data?.data ?? response.data;
};

export const requestRenewDocumentApi = async (id, formData) => {
    const response = await axiosInstance.post(`/contract-documents/${id}/renew`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data?.data ?? response.data;
};

export const requestDeleteDocumentApi = async (id, remarks) => {
    const response = await axiosInstance.post(`/contract-documents/${id}/delete-request`, { remarks });
    return response.data?.data ?? response.data;
};

export const fetchPendingApprovalsApi = async (params = {}) => {
    const response = await axiosInstance.get('/contract-documents/approvals', { params });
    return response.data?.data ?? response.data;
};

export const handleApprovalApi = async (requestId, action, remarks) => {
    const response = await axiosInstance.post(`/contract-documents/approvals/${requestId}/${action}`, { action, remarks });
    return response.data?.data ?? response.data;
};

export const fetchStaffAccessApi = async (id) => {
    const response = await axiosInstance.get(`/contract-documents/${id}/staff-access`);
    return response.data?.data ?? response.data;
};

export const updateStaffAccessApi = async (id, data) => {
    const response = await axiosInstance.post(`/contract-documents/${id}/staff-access`, data);
    return response.data?.data ?? response.data;
};

// ── Contract Extension API ──────────────────────────────────────────────────
export const extendContractApi = async (id, data) => {
    const response = await axiosInstance.post(`/contracts/${id}/extend`, data);
    return response.data?.data ?? response.data;
};

export const fetchContractExtensionsApi = async (id) => {
    const response = await axiosInstance.get(`/contracts/${id}/extensions`);
    return response.data?.data ?? response.data;
};

export const bulkTerminateContractApi = async (id, data) => {
    const response = await axiosInstance.post(`/contracts/${id}/bulk-terminate`, data);
    return response.data?.data ?? response.data;
};

export const fetchBackgroundJobStatusApi = async (jobId) => {
    const response = await axiosInstance.get(`/contracts/jobs/${jobId}`);
    return response.data?.data ?? response.data;
};
