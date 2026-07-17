import axiosInstance from "../../services/axiosInstance";

export const getCoordinators = async (params) => {
    const response = await axiosInstance.get("/coordinator", { params });
    return response.data;
};

export const getCoordinatorById = async (id) => {
    const response = await axiosInstance.get(`/coordinator/${id}`);
    return response.data;
};

export const createCoordinator = async (data) => {
    const response = await axiosInstance.post("/coordinator", data);
    return response.data;
};

export const updateCoordinator = async (id, data) => {
    const response = await axiosInstance.put(`/coordinator/${id}`, data);
    return response.data;
};

export const deleteCoordinator = async (id) => {
    const response = await axiosInstance.delete(`/coordinator/${id}`);
    return response.data;
};
