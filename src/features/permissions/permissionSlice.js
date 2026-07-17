import { createSlice } from '@reduxjs/toolkit';
import { fetchPermissions, addPermission, editPermission, removePermission } from './permissionThunk';

const initialState = {
    permissions: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
};

const permissionSlice = createSlice({
    name: 'permissions',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchPermissions.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchPermissions.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.permissions = action.payload.items || action.payload;
            })
            .addCase(fetchPermissions.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(addPermission.fulfilled, (state, action) => {
                state.permissions.push(action.payload);
            })
            .addCase(editPermission.fulfilled, (state, action) => {
                const index = state.permissions.findIndex(p => p.id === action.payload.id || p._id === action.payload._id);
                if (index !== -1) {
                    state.permissions[index] = action.payload;
                }
            })
            .addCase(removePermission.fulfilled, (state, action) => {
                state.permissions = state.permissions.filter(p => p.id !== action.payload && p._id !== action.payload);
            });
    },
});

export default permissionSlice.reducer;
