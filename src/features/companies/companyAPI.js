import axiosInstance from '../../services/axiosInstance';

export const fetchCompanies = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get('/companies', { params: cleanParams });
    return response.data?.data ?? response.data;
};

export const fetchCompanyById = async (id) => {
    const response = await axiosInstance.get(`/companies/${id}`);

    return response.data?.data
};

export const registerCompany = async (data) => {
    const response = await axiosInstance.post('/companies', data);
    return response.data;
};

export const updateCompanyApi = async (id, data) => {
    const response = await axiosInstance.put(`/companies/${id}`, data);
    return response.data;
};

export const deleteCompanyApi = async (id) => {
    const response = await axiosInstance.delete(`/companies/${id}`);
    return response.data;
};

// Assign rooms/tenants to a company
export const assignToCompany = async (companyId, data) => {
    const response = await axiosInstance.post(`/companies/${companyId}/assign`, data);
    return response.data;
};

// Unassign rooms/tenants from a company
export const unassignFromCompany = async (companyId, data) => {
    const response = await axiosInstance.post(`/companies/${companyId}/unassign`, data);
    return response.data;
};

// Fetch rooms for a company
export const fetchCompanyRooms = async (companyId, params = {}) => {
    const response = await axiosInstance.get(`/companies/${companyId}/assigned-rooms`, { params });
    return response.data?.data ?? response.data;
};

// Fetch tenants for a company
export const fetchCompanyTenants = async (companyId, params = {}) => {
    const response = await axiosInstance.get('/tenant', { params: { company_id: companyId, ...params } });
    return response.data?.data ?? response.data;
};

// Fetch bed history
export const fetchBedHistory = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get('/bed-history', { params: cleanParams });
    return response.data?.data ?? response.data;
};

// Fetch attendance history for a specific tenant (user_id)
export const fetchTenantAttendance = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get('/attendance/', { params: cleanParams });
    return response.data?.records ?? response.data?.data ?? response.data;
};
