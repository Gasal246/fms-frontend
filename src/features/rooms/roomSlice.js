import { createSlice } from '@reduxjs/toolkit';
import { fetchRooms, fetchRoomDetail, updateRoom, createRoom } from './roomThunk';

const initialState = {
    rooms: [],
    currentRoom: null,
    total: 0,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    detailStatus: 'idle',
    detailError: null,
    filters: {
        searchTerm: '',
        roomId: '',
        statusFilter: 'All',
        roomTypeFilter: 'All',
        roomStatusFilter: 'All',
        campSelected: 0,
        zoneSelected: 0,
        buildingSelected: 0,
        selectedFloor: 0,
        currentPage: 1,
        nationalitySelected: '',
        stateSelected: '',
    }
};

const roomSlice = createSlice({
    name: 'rooms',
    initialState,
    reducers: {
        clearCurrentRoom: (state) => {
            state.currentRoom = null;
        },
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = initialState.filters;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchRooms.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchRooms.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.rooms = action.payload.items || [];
                state.total = action.payload.totalItems || action.payload.total || 0;
            })
            .addCase(fetchRooms.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(fetchRoomDetail.pending, (state) => {
                state.detailStatus = 'loading';
                state.detailError = null;
            })
            .addCase(fetchRoomDetail.fulfilled, (state, action) => {
                state.detailStatus = 'succeeded';
                const data = action.payload;
                state.currentRoom = data.room || data;
            })
            .addCase(fetchRoomDetail.rejected, (state, action) => {
                state.detailStatus = 'failed';
                state.detailError = action.payload;
            })
            .addCase(createRoom.fulfilled, (state, action) => {
                const newRoom = action.payload.room || action.payload;
                state.rooms = [newRoom, ...state.rooms];
                state.total = (state.total || 0) + 1;
            })
            .addCase(updateRoom.fulfilled, (state, action) => {
                const updatedRoom = action.payload.room || action.payload;
                const id = updatedRoom.id || updatedRoom._id;
                state.rooms = state.rooms.map(r => (r.id === id || r._id === id) ? updatedRoom : r);
                if (state.currentRoom && (state.currentRoom.id === id || state.currentRoom._id === id)) {
                    state.currentRoom = updatedRoom;
                }
            });
    },
});

export const { clearCurrentRoom, setFilters, clearFilters } = roomSlice.actions;
export { fetchRooms, fetchRoomDetail, updateRoom, createRoom };
export default roomSlice.reducer;
