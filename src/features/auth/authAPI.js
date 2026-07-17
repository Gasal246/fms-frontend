import axiosInstance from '../../services/axiosInstance';

export const getRolesByEmail = async (email) => {
    const response = await axiosInstance.get("/auth/roles", {
        params: { email }
    });
    return response.data;
};

export const signin = async (credentials) => {
    // credentials should be { roleId, email, password }
    const preferred = localStorage.getItem('selected_company_membership');
    const response = await axiosInstance.post("/auth/signin", { ...credentials, ...(preferred ? { preferred_membership_id: preferred } : {}) });
    return response.data;
};

export const signout = async () => {
    const response = await axiosInstance.post("/auth/signout");
    return response.data;
};

export const getUserPermissions = async () => {
    const response = await axiosInstance.get("/auth/permissions");
    return response.data;
};
