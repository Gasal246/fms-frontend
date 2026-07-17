import { createSlice } from '@reduxjs/toolkit';
import { fetchStatuses } from './statusThunk';

const initialState = {
    statuses: [],
    status: 'idle',
    error: null,
};

const statusSlice = createSlice({
    name: 'statuses',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchStatuses.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchStatuses.fulfilled, (state, action) => {
                state.status = 'succeeded';
                // Depending on the backend response, it might be an array or { items: [] }
                state.statuses = action.payload.items || (Array.isArray(action.payload) ? action.payload : []);
            })
            .addCase(fetchStatuses.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    },
});

export default statusSlice.reducer;
