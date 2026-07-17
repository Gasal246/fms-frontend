import axiosInstance from '../../services/axiosInstance';

export const getZones = async (params = {}) => {
    const response = await axiosInstance.get("/zones", { params });
    return response.data;
};

