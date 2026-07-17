import axiosInstance from '../../services/axiosInstance';

export const getCountryStates = async (params = {}) => {
    const response = await axiosInstance.get("/country-states", { params });
    return response.data;
};

export const createCountryState = async (formData) => {
    const response = await axiosInstance.post("/country-states", formData);
    return response.data;
};

export const deleteCountryState = async (id) => {
    const response = await axiosInstance.delete(`/country-states/${id}`);
    return response.data;
};
