import axiosInstance from './axiosInstance';
export const fetchBedHistory = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get('/bed-history', { params: cleanParams });
    return response.data;
};
export const fetchTenantBedHistory = async (tenantId) => {
    const response = await axiosInstance.get(`/bed-history/tenant/${tenantId}`);
    return response.data;
};
