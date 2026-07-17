import { createSlice } from '@reduxjs/toolkit';
import { fetchBuildings, fetchBuildingsSummary, fetchBuildingsList } from './buildingThunk';


const initialState = {
    buildings: [],
    buildingsList: [],

    summary: [],
    total: 0,
    status: 'idle',
    summaryStatus: 'idle',
    error: null,
    summaryError: null,
    filters: {
        searchTerm: '',
        campSelected: 0,
        zoneSelected: 0,
        currentPage: 1,
    }
};

const buildingSlice = createSlice({
    name: 'buildings',
    initialState,
    reducers: {
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = {
                searchTerm: '',
                campSelected: 0,
                zoneSelected: 0,
                currentPage: 1,
            };
        },
    },
    extraReducers: (builder) => {
        builder
            // Handle Buildings List
            .addCase(fetchBuildings.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchBuildings.fulfilled, (state, action) => {
                state.status = 'succeeded';
                // Safe extraction of items from payload
                const items = Array.isArray(action.payload)
                    ? action.payload
                    : (action.payload?.items || action.payload?.data || []);
                state.buildings = items;

                const paginationObj = action.payload?.pagination || action.payload?.meta?.pagination;
                state.total = paginationObj?.totalItems ?? paginationObj?.total ?? action.payload?.totalItems ?? items.length;
            })
            .addCase(fetchBuildings.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Handle Buildings Summary
            .addCase(fetchBuildingsSummary.pending, (state) => {
                state.summaryStatus = 'loading';
                state.summaryError = null;
            })
            .addCase(fetchBuildingsSummary.fulfilled, (state, action) => {
                state.summaryStatus = 'succeeded';
                const items = Array.isArray(action.payload)
                    ? action.payload
                    : (action.payload?.items || action.payload?.data || []);

                state.summary = items.map(building => ({
                    id: building.id || building._id,
                    name: building.building_name || building.name,
                    building_name: building.building_name || building.name,
                    floors: (Array.isArray(building.floors) ? building.floors : []).map(floor => ({
                        id: `floor-${floor.floorNumber}`,
                        name: `Floor ${floor.floorNumber}`,
                        rooms: (Array.isArray(floor.rooms) ? floor.rooms : []).map(room => ({
                            id: room.id || room._id,
                            number: room.room_number,
                            status: room.status?.name || 'Available',
                            availableBeds: (room.totalBeds || 0) - (room.occupiedBeds || 0),
                            totalBeds: room.totalBeds || 0
                        }))
                    }))
                }));
            })
            .addCase(fetchBuildingsSummary.rejected, (state, action) => {
                state.summaryStatus = 'failed';
                state.summaryError = action.payload;
            })
            // Handle Buildings List (for filters)
            .addCase(fetchBuildingsList.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(fetchBuildingsList.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const items = Array.isArray(action.payload)
                    ? action.payload
                    : (action.payload?.items || action.payload?.data || []);
                state.buildingsList = items;
            })
            .addCase(fetchBuildingsList.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            });

    },
});

export const { setFilters, clearFilters } = buildingSlice.actions;
export default buildingSlice.reducer;
