import axiosInstance from '../../services/axiosInstance';

export const getCamps = async (params = {}) => {
    const response = await axiosInstance.get("/camps", { params });
    return response.data;
};

export const getCampsOccupancy = async (params = {}) => {
    const response = await axiosInstance.get("/camps/occupancy", { params });
    return response.data;
};
