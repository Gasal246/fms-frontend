import { createAsyncThunk } from "@reduxjs/toolkit";
import * as technicianAPI from "./technicianAPI";

export const fetchTechnicians = createAsyncThunk(
    "technicians/fetchTechnicians",
    async (params, { rejectWithValue }) => {
        try {
            const data = await technicianAPI.getTechnicians(params);
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchTechnicianDetail = createAsyncThunk(
    "technicians/fetchTechnicianDetail",
    async (id, { rejectWithValue }) => {
        try {
            const data = await technicianAPI.getTechnicianById(id);
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createTechnician = createAsyncThunk(
    "technicians/createTechnician",
    async (technicianData, { rejectWithValue }) => {
        try {
            const data = await technicianAPI.createTechnician(technicianData);
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateTechnician = createAsyncThunk(
    "technicians/updateTechnician",
    async ({ id, data: technicianData }, { rejectWithValue }) => {
        try {
            const data = await technicianAPI.updateTechnician(id, technicianData);
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const deleteTechnician = createAsyncThunk(
    "technicians/deleteTechnician",
    async (id, { rejectWithValue }) => {
        try {
            const data = await technicianAPI.deleteTechnician(id);
            return { id, ...data };
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);
