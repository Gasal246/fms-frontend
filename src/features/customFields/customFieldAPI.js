import axiosInstance from '../../services/axiosInstance';

export const fetchCustomFieldsDefinition = async (module) => {
    const response = await axiosInstance.get('/custom-fields', { params: { module } });
    return response.data?.data ?? response.data;
};

export const saveCustomFieldsDefinition = async (data) => {
    const response = await axiosInstance.post('/custom-fields', data);
    return response.data?.data ?? response.data;
};

export const validateCustomFieldPayload = async (module, payload) => {
    const response = await axiosInstance.post('/custom-fields/validate', { module, payload });
    return response.data?.data ?? response.data;
};
