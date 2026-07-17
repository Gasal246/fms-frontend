import axiosInstance from '../../services/axiosInstance';

export const uploadImportFile = async (formData) => {
    const response = await axiosInstance.post('/tenant-import/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data?.data ?? response.data;
};

export const fetchImportJobs = async (params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get('/tenant-import', { params: cleanParams });
    return response.data?.data ?? response.data;
};

export const fetchImportJobById = async (id) => {
    const response = await axiosInstance.get(`/tenant-import/${id}`);
    return response.data?.data ?? response.data;
};

export const fetchImportJobStatus = async (id) => {
    const response = await axiosInstance.get(`/tenant-import/${id}/status`);
    return response.data?.data ?? response.data;
};

export const fetchImportJobPreview = async (id, params = {}) => {
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get(`/tenant-import/${id}/preview`, { params: cleanParams });
    return response.data?.data ?? response.data;
};

export const confirmImportJob = async (id) => {
    const response = await axiosInstance.post(`/tenant-import/${id}/confirm`);
    return response.data?.data ?? response.data;
};

export const cancelImportJob = async (id) => {
    const response = await axiosInstance.delete(`/tenant-import/${id}/cancel`);
    return response.data?.data ?? response.data;
};

export const downloadImportTemplateUrl = () => {
    // Return relative URL for templates download, or trigger blob fetch
    return `${axiosInstance.defaults.baseURL || ''}/tenant-import/template`;
};

export const downloadImportErrorsUrl = (id) => {
    return `${axiosInstance.defaults.baseURL || ''}/tenant-import/${id}/errors`;
};
