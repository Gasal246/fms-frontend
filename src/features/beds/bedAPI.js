import axiosInstance from '../../services/axiosInstance';

export const getBeds = async (params = {}) => {
    const response = await axiosInstance.get("/beds", { params });
    return response.data;
};

export const getBedById = async (id) => {
    const response = await axiosInstance.get(`/beds/${id}`);
    return response.data;
};

export const updateBed = async (id, formData) => {
    const response = await axiosInstance.put(`/beds/${id}`, formData);
    return response.data;
};

export const createBed = async (formData) => {
    const response = await axiosInstance.post("/beds", formData);
    return response.data;
};
export const deleteBed = async (id) => {
    const response = await axiosInstance.delete(`/beds/${id}`);
    return response.data;
};

export const bulkAllocateBeds = async (payload) => {
    const response = await axiosInstance.post("/beds/bulk-allocate", payload);
    return response.data;
};
