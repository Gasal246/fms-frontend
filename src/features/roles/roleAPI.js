import axiosInstance from '../../services/axiosInstance';

export const getRoles = async () => {
    const response = await axiosInstance.get('/roles');
    return response.data;
};

export const createRole = async (formData) => {
    const response = await axiosInstance.post('/roles', formData);
    return response.data;
};

export const updateRole = async (formData) => {
    const id = formData.id || formData._id;
    const response = await axiosInstance.put(`/roles/${id}`, formData);
    return response.data;
};

export const deleteRole = async (id) => {
    const response = await axiosInstance.delete(`/roles/${id}`);
    return response.data;
};

export const assignPermissionsToRole = async (roleId, permissionIds) => {
    const response = await axiosInstance.post(`/permissions/assign`, {
        role_id: roleId,
        permission_ids: permissionIds
    });
    return response.data;
};
