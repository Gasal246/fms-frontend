import { createSlice } from "@reduxjs/toolkit";
import { 
    fetchTechnicians, 
    fetchTechnicianDetail, 
    createTechnician, 
    updateTechnician, 
    deleteTechnician 
} from "./technicianThunk";

const initialState = {
    technicians: [],
    pagination: {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    },
    status: "idle",
    error: null,
    selectedTechnician: null,
    detailStatus: "idle",
    actionStatus: "idle",
};

const technicianSlice = createSlice({
    name: "technicians",
    initialState,
    reducers: {
        clearActionStatus: (state) => {
            state.actionStatus = "idle";
            state.error = null;
        },
        clearSelectedTechnician: (state) => {
            state.selectedTechnician = null;
            state.detailStatus = "idle";
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTechnicians.pending, (state) => {
                state.status = "loading";
            })
            .addCase(fetchTechnicians.fulfilled, (state, action) => {
                state.status = "succeeded";
                if (action.payload && action.payload.items) {
                    state.technicians = action.payload.items;
                    state.pagination = {
                        total: action.payload.total,
                        page: action.payload.page,
                        limit: action.payload.limit,
                        totalPages: action.payload.totalPages,
                    };
                } else {
                    state.technicians = action.payload;
                }
            })
            .addCase(fetchTechnicians.rejected, (state, action) => {
                state.status = "failed";
                state.error = action.payload;
            })
            .addCase(fetchTechnicianDetail.pending, (state) => {
                state.detailStatus = "loading";
            })
            .addCase(fetchTechnicianDetail.fulfilled, (state, action) => {
                state.detailStatus = "succeeded";
                state.selectedTechnician = action.payload;
            })
            .addCase(fetchTechnicianDetail.rejected, (state, action) => {
                state.detailStatus = "failed";
                state.error = action.payload;
            })
            .addCase(createTechnician.pending, (state) => {
                state.actionStatus = "loading";
            })
            .addCase(createTechnician.fulfilled, (state, action) => {
                state.actionStatus = "succeeded";
                state.technicians.unshift(action.payload);
                state.pagination.total += 1;
            })
            .addCase(createTechnician.rejected, (state, action) => {
                state.actionStatus = "failed";
                state.error = action.payload;
            })
            .addCase(updateTechnician.pending, (state) => {
                state.actionStatus = "loading";
            })
            .addCase(updateTechnician.fulfilled, (state, action) => {
                state.actionStatus = "succeeded";
                const index = state.technicians.findIndex(t => (t.id || t._id) === (action.payload.id || action.payload._id));
                if (index !== -1) {
                    state.technicians[index] = action.payload;
                }
            })
            .addCase(updateTechnician.rejected, (state, action) => {
                state.actionStatus = "failed";
                state.error = action.payload;
            })
            .addCase(deleteTechnician.pending, (state) => {
                state.actionStatus = "loading";
            })
            .addCase(deleteTechnician.fulfilled, (state, action) => {
                state.actionStatus = "succeeded";
                state.technicians = state.technicians.filter(t => (t.id || t._id) !== action.payload.id);
                state.pagination.total -= 1;
            })
            .addCase(deleteTechnician.rejected, (state, action) => {
                state.actionStatus = "failed";
                state.error = action.payload;
            });
    },
});

export const { clearActionStatus, clearSelectedTechnician } = technicianSlice.actions;

export default technicianSlice.reducer;
