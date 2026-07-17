import axiosInstance from './axiosInstance';

/** GET /technician-sites/list-camps */
export const listCampsForTechnician = async (params = {}) => {
    const response = await axiosInstance.get('/technician-sites/list-camps', { params });
    return response.data;
};

/** GET /technician-sites/:technician_id/camps */
export const getTechnicianCamps = async (technicianId) => {
    const response = await axiosInstance.get(`/technician-sites/${technicianId}/camps`);
    return response.data;
};

/** POST /technician-sites/assign  (camp_ids is an array) */
export const assignTechnicianToSites = async ({ technician_id, client_id, camp_ids, status = 1 }) => {
    const response = await axiosInstance.post('/technician-sites/assign', {
        technician_id,
        ...(client_id ? { client_id } : {}),
        camp_ids,
        status,
    });
    return response.data;
};

/** DELETE /technician-sites/unassign  (removes a single camp) */
export const unassignTechnicianFromSite = async ({ technician_id, camp_id }) => {
    const response = await axiosInstance.delete('/technician-sites/unassign', {
        data: { technician_id, camp_id }
    });
    return response.data;
};
