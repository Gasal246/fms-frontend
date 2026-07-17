import { createSlice } from "@reduxjs/toolkit";
import {
    fetchCoordinators,
    fetchCoordinatorDetail,
    createCoordinator,
    updateCoordinator,
    deleteCoordinator
} from "./coordinatorThunk";

const initialState = {
    coordinators: [],
    pagination: {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    },
    status: "idle", // 'idle' | 'loading' | 'succeeded' | 'failed'
    error: null,
    selectedCoordinator: null,
    detailStatus: "idle",
    filters: {
        searchTerm: "",
        status: undefined,
    },
    actionStatus: "idle", // For create/update/delete tracking
};

const coordinatorSlice = createSlice({
    name: "coordinators",
    initialState,
    reducers: {
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = initialState.filters;
        },
        setSelectedCoordinator: (state, action) => {
            state.selectedCoordinator = action.payload;
        },
        clearSelectedCoordinator: (state) => {
            state.selectedCoordinator = null;
            state.detailStatus = "idle";
        },
        clearActionStatus: (state) => {
            state.actionStatus = "idle";
            state.error = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchCoordinators.pending, (state) => {
                state.status = "loading";
            })
            .addCase(fetchCoordinators.fulfilled, (state, action) => {
                state.status = "succeeded";
                // Handle paginated response
                if (action.payload && action.payload.items) {
                    state.coordinators = action.payload.items;
                    state.pagination = {
                        total: action.payload.total,
                        page: action.payload.page,
                        limit: action.payload.limit,
                        totalPages: action.payload.totalPages,
                    };
                } else {
                    state.coordinators = action.payload;
                }
            })
            .addCase(fetchCoordinators.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload;
            })
            // Fetch single coordinator detail
            .addCase(fetchCoordinatorDetail.pending, (state) => {
                state.detailStatus = "loading";
            })
            .addCase(fetchCoordinatorDetail.fulfilled, (state, action) => {
                state.detailStatus = "succeeded";
                state.selectedCoordinator = action.payload;
            })
            .addCase(fetchCoordinatorDetail.rejected, (state, action) => {
                state.detailStatus = "failed";
                state.error = action.payload;
            })
            // Create Coordinator
            .addCase(createCoordinator.pending, (state) => {
                state.actionStatus = "loading";
            })
            .addCase(createCoordinator.fulfilled, (state, action) => {
                state.actionStatus = "succeeded";
                state.coordinators.unshift(action.payload);
                state.pagination.total += 1;
            })
            .addCase(createCoordinator.rejected, (state, action) => {
                state.actionStatus = "failed";
                state.error = action.payload;
            })
            // Update Coordinator
            .addCase(updateCoordinator.pending, (state) => {
                state.actionStatus = "loading";
            })
            .addCase(updateCoordinator.fulfilled, (state, action) => {
                state.actionStatus = "succeeded";
                const index = state.coordinators.findIndex(c => (c.id || c._id) === (action.payload.id || action.payload._id));
                if (index !== -1) {
                    state.coordinators[index] = action.payload;
                }
                if (state.selectedCoordinator && (state.selectedCoordinator.id || state.selectedCoordinator._id) === (action.payload.id || action.payload._id)) {
                    state.selectedCoordinator = action.payload;
                }
            })
            .addCase(updateCoordinator.rejected, (state, action) => {
                state.actionStatus = "failed";
                state.error = action.payload;
            })
            // Delete Coordinator
            .addCase(deleteCoordinator.pending, (state) => {
                state.actionStatus = "loading";
            })
            .addCase(deleteCoordinator.fulfilled, (state, action) => {
                state.actionStatus = "succeeded";
                state.coordinators = state.coordinators.filter(c => (c.id || c._id) !== action.payload.id);
                state.pagination.total -= 1;
            })
            .addCase(deleteCoordinator.rejected, (state, action) => {
                state.actionStatus = "failed";
                state.error = action.payload;
            });
    },
});

export const { setFilters, clearFilters, setSelectedCoordinator, clearSelectedCoordinator, clearActionStatus } = coordinatorSlice.actions;

export default coordinatorSlice.reducer;
