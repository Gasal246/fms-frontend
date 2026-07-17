import { createSlice } from '@reduxjs/toolkit';
import { fetchBeds, fetchBedDetail, updateBed, createBed, deleteBed } from './bedThunk';

const initialState = {
    beds: [],
    currentBed: null,
    total: 0,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
};

const bedSlice = createSlice({
    name: 'beds',
    initialState,
    reducers: {
        clearCurrentBed: (state) => {
            state.currentBed = null;
        },
        clearBeds: (state) => {
            state.beds = [];
            state.total = 0;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchBeds.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchBeds.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.beds = action.payload.items || action.payload.beds || action.payload || [];
                state.total = action.payload.totalItems || action.payload.total || (Array.isArray(action.payload) ? action.payload.length : 0);
            })
            .addCase(fetchBeds.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(fetchBedDetail.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchBedDetail.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.currentBed = action.payload.bed || action.payload;
            })
            .addCase(fetchBedDetail.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(createBed.fulfilled, (state, action) => {
                const newBed = action.payload.bed || action.payload;
                if (Array.isArray(state.beds)) {
                    state.beds = [newBed, ...state.beds];
                } else {
                    state.beds = [newBed];
                }
                state.total = (state.total || 0) + 1;
            })
            .addCase(updateBed.fulfilled, (state, action) => {
                const updatedBed = action.payload.bed || action.payload;
                const id = updatedBed.id || updatedBed._id;
                if (Array.isArray(state.beds)) {
                    state.beds = state.beds.map(b => (b.id === id || b._id === id) ? updatedBed : b);
                }
                if (state.currentBed && (state.currentBed.id === id || state.currentBed._id === id)) {
                    state.currentBed = updatedBed;
                }
            })
            .addCase(deleteBed.fulfilled, (state, action) => {
                const id = action.payload.id;
                if (Array.isArray(state.beds)) {
                    state.beds = state.beds.filter(b => b.id !== id && b._id !== id);
                }
                if (state.currentBed && (state.currentBed.id === id || state.currentBed._id === id)) {
                    state.currentBed = null;
                }
                state.total = Math.max(0, (state.total || 0) - 1);
            });
    },
});

export const { clearCurrentBed, clearBeds } = bedSlice.actions;
export { fetchBeds, fetchBedDetail, updateBed, createBed, deleteBed };
export default bedSlice.reducer;
