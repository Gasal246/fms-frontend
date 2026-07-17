import axiosInstance from './axiosInstance';

/** GET /coordinator-zones/list-zones */
export const listZonesForCoordinator = async (params = {}) => {
    const response = await axiosInstance.get('/coordinator-zones/list-zones', { params });
    return response.data;
};

/** GET /coordinator-zones/:coordinator_id/zones */
export const getCoordinatorZones = async (coordinatorId) => {
    const response = await axiosInstance.get(`/coordinator-zones/${coordinatorId}/zones`);
    return response.data;
};

/** POST /coordinator-zones/assign */
export const assignCoordinatorToZone = async ({ coordinator_id, zone_id, status = 1 }) => {
    const response = await axiosInstance.post('/coordinator-zones/assign', { coordinator_id, zone_id, status });
    return response.data;
};

/** DELETE /coordinator-zones/unassign */
export const unassignCoordinatorFromZone = async ({ coordinator_id, zone_id }) => {
    const response = await axiosInstance.delete('/coordinator-zones/unassign', {
        data: { coordinator_id, zone_id }
    });
    return response.data;
};
