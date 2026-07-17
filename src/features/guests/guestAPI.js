import axiosInstance from '../../services/axiosInstance';

export const getGuests = async (params = {}) => {
    // Strip out any null / undefined / empty-string values so the backend
    // never receives an empty filter param that would narrow results incorrectly.
    const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
    );
    const response = await axiosInstance.get("/guests", { params: cleanParams });
    return response.data;
};

export const fetchGuestById = async (id) => {
    const response = await axiosInstance.get(`/guests/${id}`);
    return response.data;
};

export const createGuestApi = async (guestData) => {
    const response = await axiosInstance.post("/guests", guestData);
    return response.data;
};

export const updateGuestApi = async (id, guestData) => {
    const response = await axiosInstance.put(`/guests/${id}`, guestData);
    return response.data;
};

export const deleteGuestApi = async (id) => {
    const response = await axiosInstance.delete(`/guests/${id}`);
    return response.data;
};
