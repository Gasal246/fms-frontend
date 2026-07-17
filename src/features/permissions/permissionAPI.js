import axiosInstance from '../../services/axiosInstance';

export const getPermissions = async () => {
    const response = await axiosInstance.get('/permissions');
    return response.data.data;
};

export const createPermission = async (formData) => {
    const response = await axiosInstance.post('/permissions', formData);
    return response.data;
};

export const updatePermission = async (formData) => {
    const id = formData.id || formData._id;
    const response = await axiosInstance.put(`/permissions/${id}`, formData);
    return response.data;
};

export const deletePermission = async (id) => {
    const response = await axiosInstance.delete(`/permissions/${id}`);
    return response.data;
};

