import axiosInstance from '../../services/axiosInstance';

export const fetchTenants = async (params = {}) => {
    // Strip out any null / undefined / empty-string values so the backend
    // never receives an empty filter param that would narrow results incorrectly.
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get("/tenant", { params: cleanParams });
    // response.data is the full backend envelope; .data is the inner payload
    // (same shape the slice has always received)

    return response.data.data ?? response.data;
};


export const registerTenant = async (tenantData) => {
    const response = await axiosInstance.post("/tenant/register", tenantData);
    return response.data;
};

export const updateTenantApi = async (id, tenantData) => {
    const response = await axiosInstance.put(`/tenant/${id}`, { data: tenantData });
    return response.data;
};

export const deleteTenantApi = async (id) => {
    const response = await axiosInstance.delete(`/tenant/${id}`);
    return response.data;
};

export const fetchTenantById = async (id) => {
    const response = await axiosInstance.get(`/tenant/${id}`);
    return response.data.data ?? response.data;
};

export const fetchBasicTenantById = async (id) => {
    const response = await axiosInstance.get(`/tenant/${id}/basic`);
    return response.data.data ?? response.data;
};
