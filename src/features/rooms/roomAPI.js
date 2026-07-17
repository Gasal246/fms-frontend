import axiosInstance from '../../services/axiosInstance';

export const getRooms = async (params = {}) => {
    const response = await axiosInstance.get("/rooms", { params });


    return response.data;
};

export const getRoomById = async (id) => {
    const response = await axiosInstance.get(`/room-summaries/${id}`);
    const data = response.data;
    return {
        ...data,
        _id: data.room_id || data._id,
        id: data.room_id || data.id || data._id,
        summary_id: data._id,
        camp_id: { camp_name: data.Camp },
        zone_id: { zone_name: data.Zone },
        building_id: { building_name: data.Building },
        floor: data.Floor,
        occupancy: parseInt(data.Capacity) || 0,
        available_space: (parseInt(data.Capacity) || 0) - (parseInt(data.Occupied) || 0)
    };
};

export const updateRoom = async (formData) => {
    const id = formData.id || formData._id;
    const response = await axiosInstance.put(`/rooms/${id}`, formData);
    return response.data;
};


export const createRoom = async (formData) => {

    const response = await axiosInstance.post("/rooms", formData);
    return response.data;
};
