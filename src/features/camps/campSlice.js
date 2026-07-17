import { createSlice } from '@reduxjs/toolkit';
import { fetchCamps, fetchCampsOccupancy } from './campThunk';

const initialState = {
    camps: [],
    status: 'idle',
    error: null,
    // Occupancy state
    occupancy: [],
    occupancyStatus: 'idle',
    occupancyError: null,
    occupancyTotal: 0,
    occupancyPage: 1,
    occupancyTotalPages: 1,
};

const campSlice = createSlice({
    name: 'camps',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchCamps.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchCamps.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const items = Array.isArray(action.payload) 
                    ? action.payload 
                    : (action.payload?.items || action.payload?.data || []);
                state.camps = items;
            })
            .addCase(fetchCamps.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // Occupancy
            .addCase(fetchCampsOccupancy.pending, (state) => {
                state.occupancyStatus = 'loading';
                state.occupancyError = null;
            })
            .addCase(fetchCampsOccupancy.fulfilled, (state, action) => {
                state.occupancyStatus = 'succeeded';
                state.occupancy = action.payload?.data || [];
                state.occupancyTotal = action.payload?.total || 0;
                state.occupancyPage = action.payload?.page || 1;
                state.occupancyTotalPages = action.payload?.totalPages || 1;
            })
            .addCase(fetchCampsOccupancy.rejected, (state, action) => {
                state.occupancyStatus = 'failed';
                state.occupancyError = action.payload;
            });
    },
});

export default campSlice.reducer;
