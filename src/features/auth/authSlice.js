import { createSlice } from '@reduxjs/toolkit';
import { fetchRoleByEmail, loginUser, logoutUser, fetchUserPermissions } from './authThunk';
import { ROLE_LABELS } from '../../utils/constants';


const initialState = {
    user: null,
    userId: null,
    role: null,
    permissions: [],
    availableRoles: [],
    selectedRole: null,
    isAuthenticated: false,
    status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    permissionsLoaded: false,
};

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
        },
        setSelectedRole: (state, action) => {
            state.selectedRole = action.payload;
        },
        setPermissions: (state, action) => {
            state.permissions = action.payload;
        },
        login: (state) => {
            state.isAuthenticated = true;
        },
        logout: (state) => {
            state.user = null;
            state.userId = null;
            state.role = null;
            state.permissions = [];
            state.availableRoles = [];
            state.selectedRole = null;
            state.isAuthenticated = false;
            state.permissionsLoaded = false;
        },
        restoreAuth: (state, action) => {
            const data = action.payload;
            if (!data) return;

            let permissions = [];
            let role = null;

            if (Array.isArray(data)) {
                permissions = data;
            } else if (typeof data === 'object') {
                permissions = data.permissions || [];
                role = data.role || null;
            }

            state.permissions = permissions;
            state.isAuthenticated = true;
            if (data.user) {
                state.user = data.user;
                state.userId = data.user.id || data.user._id;
            }
            if (role) {
                const isStringRole = typeof role === 'string';
                state.role = isStringRole ? { role_slug: role } : role;
                const slug = isStringRole ? role : (role.slug || role.role_slug || state.selectedRole?.role_slug);
                state.selectedRole = {
                    id: isStringRole ? (state.selectedRole?.id || null) : (role._id || role.id || state.selectedRole?.id),
                    name: isStringRole ? (ROLE_LABELS[role] || state.selectedRole?.name || role) : (role.name || state.selectedRole?.name),
                    role_slug: slug,
                    user_id: data.user?.id || data.user?._id || state.userId || (isStringRole ? null : role.user_id)
                };
            }
        },
        prepareRoleSwitch: (state, action) => {
            state.isAuthenticated = false;
            if (action.payload) {
                state.selectedRole = action.payload;
            }
        },
        clearAvailableRoles: (state) => {
            state.availableRoles = [];
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchRoleByEmail.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchRoleByEmail.fulfilled, (state, action) => {
                state.status = 'succeeded';


                // Robust parsing for different API formats
                let roles = [];
                if (Array.isArray(action.payload)) {
                    roles = action.payload;
                } else if (action.payload && typeof action.payload === 'object') {
                    // Handle formats like { roles: [...] } or { role: [...] }
                    roles = action.payload.roles || action.payload.role || [action.payload];
                }

                // Store user data or userId if provided in the root of response
                if (action.payload) {
                    if (action.payload.user) state.user = action.payload.user;
                    if (action.payload.userId) state.userId = action.payload.userId;
                }



                // Filter out invalid items and ensure array
                state.availableRoles = Array.isArray(roles) ? roles.filter(Boolean) : [];

                if (state.availableRoles.length === 0) {
                    state.error = "No roles found for this email.";
                }
            })
            .addCase(fetchRoleByEmail.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(loginUser.pending, (state) => {
                state.status = 'loading';
                state.error = null;
                // Clear stale permissions from previous role immediately
                state.permissions = [];
                state.permissionsLoaded = false;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.isAuthenticated = true;

                if (action.payload && action.payload.user) {
                    const { role, permissions, ...userData } = action.payload.user;
                    state.user = userData;
                    state.userId = userData.id || userData._id;
                    state.role = typeof role === 'string' ? { role_slug: role } : role;
                    state.permissions = permissions || [];
                    state.permissionsLoaded = true;
                    
                    // Ensure selectedRole is perfectly in sync with the successful login role
                    // The backend might return role as a slug string or an object
                    if (role) {
                        const isStringRole = typeof role === 'string';
                        const slug = isStringRole ? role : (role.slug || role.role_slug || state.selectedRole?.role_slug);

                        state.selectedRole = {
                            id: isStringRole ? state.selectedRole?.id : (role._id || role.id || state.selectedRole?.id),
                            name: isStringRole ? (ROLE_LABELS[role] || state.selectedRole?.name) : (role.name || state.selectedRole?.name),
                            role_slug: slug,
                            user_id: userData.id || userData._id || state.selectedRole?.user_id
                        };
                    }
                }
            })


            .addCase(loginUser.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })
            .addCase(logoutUser.fulfilled, (state) => {
                state.user = null;
                state.userId = null;
                state.role = null;
                state.permissions = [];
                state.availableRoles = [];
                state.selectedRole = null;
                state.isAuthenticated = false;
                state.status = 'idle';
                state.permissionsLoaded = false;
            })
            .addCase(fetchUserPermissions.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(fetchUserPermissions.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.permissionsLoaded = true;

                // Handle various response formats gracefully
                const payload = action.payload || {};
                const data = payload.data || payload;
                
                const permissions = data.permissions || [];
                const role = data.role || null;
                const user = data.user || null;

                state.permissions = Array.isArray(permissions) ? permissions : [];
                
                if (role) {
                    state.role = typeof role === 'string' ? { role_slug: role } : role;
                    
                    const isStringRole = typeof role === 'string';
                    const slug = isStringRole ? role : (role.slug || role.role_slug || state.selectedRole?.role_slug);
                    
                    state.selectedRole = {
                        id: isStringRole ? state.selectedRole?.id : (role._id || role.id || state.selectedRole?.id),
                        name: isStringRole ? (ROLE_LABELS[role] || state.selectedRole?.name) : (role.name || state.selectedRole?.name),
                        role_slug: slug,
                        user_id: state.user?.id || state.user?._id || state.selectedRole?.user_id
                    };
                }
                
                if (user) {
                    const { role: userRole, permissions: userPerms, ...userData } = user;
                    state.user = { ...state.user, ...userData };
                    if (userData.id || userData._id) {
                        state.userId = userData.id || userData._id;
                    }
                }
            })
            .addCase(fetchUserPermissions.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            });


    },
});

export const { login, logout, setUser, setSelectedRole, prepareRoleSwitch, clearAvailableRoles, setPermissions, restoreAuth } = authSlice.actions;
export { fetchRoleByEmail, loginUser, logoutUser, fetchUserPermissions }; // Re-export for convenience
export default authSlice.reducer;
