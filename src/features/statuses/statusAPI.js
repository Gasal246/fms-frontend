import axiosInstance from '../../services/axiosInstance';

export const getStatuses = async () => {
    const response = await axiosInstance.get("/statuses");
    return response.data;
};
