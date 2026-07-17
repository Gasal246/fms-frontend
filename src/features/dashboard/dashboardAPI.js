import axiosInstance from '../../services/axiosInstance';

export const getDashboardSummary = async (params = {}) => {
    const response = await axiosInstance.get("/dashboard/summary", { params });
    return response.data;
};
