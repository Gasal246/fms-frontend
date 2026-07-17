import { createSlice } from '@reduxjs/toolkit';
import { fetchZones } from './zoneThunk';

const initialState = {
    zones: [],
    status: 'idle',
    error: null,
};

const zoneSlice = createSlice({
    name: 'zones',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchZones.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchZones.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const items = Array.isArray(action.payload)
                    ? action.payload
                    : (action.payload?.items || action.payload?.data || []);
                state.zones = items;
            })
            .addCase(fetchZones.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    },
});

export default zoneSlice.reducer;
