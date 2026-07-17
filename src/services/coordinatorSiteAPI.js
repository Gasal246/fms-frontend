import axiosInstance from './axiosInstance';

/** GET /coordinator-sites/list-camps */
export const listCampsForCoordinator = async (params = {}) => {
    const response = await axiosInstance.get('/coordinator-sites/list-camps', { params });
    return response.data;
};

/** GET /coordinator-sites/:coordinator_id/camps */
export const getCoordinatorCamps = async (coordinatorId) => {
    const response = await axiosInstance.get(`/coordinator-sites/${coordinatorId}/camps`);
    return response.data;
};

/** POST /coordinator-sites/assign */
export const assignCoordinatorToSite = async ({ coordinator_id, camp_id, status = 1 }) => {
    const response = await axiosInstance.post('/coordinator-sites/assign', { coordinator_id, camp_id, status });
    return response.data;
};

/** DELETE /coordinator-sites/unassign */
export const unassignCoordinatorFromSite = async ({ coordinator_id, camp_id }) => {
    const response = await axiosInstance.delete('/coordinator-sites/unassign', {
        data: { coordinator_id, camp_id }
    });
    return response.data;
};
