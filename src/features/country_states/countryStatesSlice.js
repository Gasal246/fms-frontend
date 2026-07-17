import { createSlice } from '@reduxjs/toolkit';
import { fetchCountryStates, addCountryState, removeCountryState } from './countryStatesThunk';

const initialState = {
    countryStates: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    actionLoading: false,
    error: null,
};

const countryStatesSlice = createSlice({
    name: 'countryStates',
    initialState,
    reducers: {
        clearCountryStateError: (state) => {
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            // fetchCountryStates
            .addCase(fetchCountryStates.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchCountryStates.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const items = Array.isArray(action.payload)
                    ? action.payload
                    : (action.payload?.items || action.payload?.data || []);
                state.countryStates = items;
            })
            .addCase(fetchCountryStates.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            // addCountryState
            .addCase(addCountryState.pending, (state) => {
                state.actionLoading = true;
                state.error = null;
            })
            .addCase(addCountryState.fulfilled, (state, action) => {
                state.actionLoading = false;
                state.countryStates.unshift(action.payload);
            })
            .addCase(addCountryState.rejected, (state, action) => {
                state.actionLoading = false;
                state.error = action.payload;
            })
            // removeCountryState
            .addCase(removeCountryState.pending, (state) => {
                state.actionLoading = true;
                state.error = null;
            })
            .addCase(removeCountryState.fulfilled, (state, action) => {
                state.actionLoading = false;
                state.countryStates = state.countryStates.filter(c => (c._id || c.id) !== action.payload);
            })
            .addCase(removeCountryState.rejected, (state, action) => {
                state.actionLoading = false;
                state.error = action.payload;
            });
    },
});

export const { clearCountryStateError } = countryStatesSlice.actions;
export default countryStatesSlice.reducer;
