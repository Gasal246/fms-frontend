import axiosInstance from "../../services/axiosInstance";

export const getTechnicians = async (params) => {
    const response = await axiosInstance.get("/technician", { params });
    return response.data;
};

export const getTechnicianById = async (id) => {
    const response = await axiosInstance.get(`/technician/${id}`);
    return response.data;
};

export const createTechnician = async (data) => {
    const response = await axiosInstance.post("/technician", data);
    return response.data;
};

export const updateTechnician = async (id, data) => {
    const response = await axiosInstance.put(`/technician/${id}`, data);
    return response.data;
};

export const deleteTechnician = async (id) => {
    const response = await axiosInstance.delete(`/technician/${id}`);
    return response.data;
};
