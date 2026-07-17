import axiosInstance from '../../services/axiosInstance';

export const getBuildings = async (params = {}) => {
    const response = await axiosInstance.get("/buildings", { params }); // Debug log to check the response
    return response.data;
};

export const getBuildingsOccupancySummary = async (params = {}) => {
    const response = await axiosInstance.get("/buildings/occupancy-summary", { params });
    return response.data;
};
