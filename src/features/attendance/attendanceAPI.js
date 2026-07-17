import api from '../../services/axiosInstance';

export const checkInAPI = async (data) => {
    return await api.post('/attendance/check-in', data);
};

export const checkOutAPI = async (data) => {
    return await api.post('/attendance/check-out', data);
};

export const getAttendanceAPI = async (params) => {
    return await api.get('/attendance/', { params });
};

export const getUserSummaryAPI = async (user_id, date) => {
    return await api.get(`/attendance/${user_id}/summary`, { params: { date } });
};
