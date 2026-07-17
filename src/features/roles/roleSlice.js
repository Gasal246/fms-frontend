import { createSlice } from '@reduxjs/toolkit';
import { fetchRoles, addRole, editRole, removeRole, updateRolePermissions } from './roleThunk';

const initialState = {
    roles: [],
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
};

const roleSlice = createSlice({
    name: 'roles',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchRoles.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchRoles.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.roles = action.payload.items || action.payload;
            })
            .addCase(fetchRoles.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(addRole.fulfilled, (state, action) => {
                state.roles.push(action.payload);
            })
            .addCase(editRole.fulfilled, (state, action) => {
                const index = state.roles.findIndex(r => r.id === action.payload.id || r._id === action.payload._id);
                if (index !== -1) {
                    state.roles[index] = action.payload;
                }
            })
            .addCase(removeRole.fulfilled, (state, action) => {
                state.roles = state.roles.filter(r => r.id !== action.payload && r._id !== action.payload);
            })
            .addCase(updateRolePermissions.fulfilled, (state, action) => {
                const index = state.roles.findIndex(r => r.id === action.payload.roleId || r._id === action.payload.roleId);
                if (index !== -1) {
                    state.roles[index].permissions = action.payload.permissions;
                }
            });
    },
});

export default roleSlice.reducer;
