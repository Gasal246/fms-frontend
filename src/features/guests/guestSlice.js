import { createSlice } from '@reduxjs/toolkit';
import { fetchGuests, getGuestDetail, createGuest, editGuest, removeGuest } from './guestThunk';

const initialState = {
    guests: [],
    status: 'idle',
    error: null,
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    currentGuest: null,
    currentGuestStatus: 'idle',
    currentGuestError: null,
};

const guestSlice = createSlice({
    name: 'guests',
    initialState,
    reducers: {
        clearGuestError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchGuests.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchGuests.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const payload = action.payload || {};
                
                if (payload.items && Array.isArray(payload.items)) {
                    state.guests = payload.items;
                    state.total = payload.total || payload.items.length;
                    state.page = payload.page || 1;
                    state.limit = payload.limit || 10;
                    state.totalPages = payload.totalPages || 1;
                } else if (Array.isArray(payload)) {
                    state.guests = payload;
                    state.total = payload.length;
                    state.totalPages = 1;
                } else if (payload.data && Array.isArray(payload.data)) {
                    state.guests = payload.data;
                    state.total = payload.total || payload.data.length;
                    state.page = payload.page || 1;
                    state.totalPages = payload.totalPages || 1;
                }
            })
            .addCase(fetchGuests.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(createGuest.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(createGuest.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const newGuest = action.payload?.data || action.payload;
                if (newGuest) {
                    state.guests.unshift(newGuest);
                    state.total += 1;
                }
            })
            .addCase(createGuest.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(editGuest.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(editGuest.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const updated = action.payload?.data || action.payload;
                if (updated) {
                    const index = state.guests.findIndex(g => g._id === updated._id || g.id === updated.id);
                    if (index !== -1) {
                        state.guests[index] = updated;
                    }
                    if (state.currentGuest && (state.currentGuest._id === updated._id || state.currentGuest.id === updated.id)) {
                        state.currentGuest = updated;
                    }
                }
            })
            .addCase(editGuest.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(removeGuest.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(removeGuest.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const id = action.payload;
                state.guests = state.guests.filter(g => g._id !== id && g.id !== id);
                state.total = Math.max(0, state.total - 1);
            })
            .addCase(removeGuest.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(getGuestDetail.pending, (state) => {
                state.currentGuestStatus = 'loading';
                state.currentGuestError = null;
            })
            .addCase(getGuestDetail.fulfilled, (state, action) => {
                state.currentGuestStatus = 'succeeded';
                state.currentGuest = action.payload?.data || action.payload;
            })
            .addCase(getGuestDetail.rejected, (state, action) => {
                state.currentGuestStatus = 'failed';
                state.currentGuestError = action.payload;
            });
    },
});

export const { clearGuestError } = guestSlice.actions;
export default guestSlice.reducer;
