import { createAsyncThunk } from "@reduxjs/toolkit";
import * as coordinatorAPI from "./coordinatorAPI";

export const fetchCoordinators = createAsyncThunk(
    "coordinators/fetchCoordinators",
    async (params, { rejectWithValue }) => {
        try {
            const data = await coordinatorAPI.getCoordinators(params);
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const fetchCoordinatorDetail = createAsyncThunk(
    "coordinators/fetchCoordinatorDetail",
    async (id, { rejectWithValue }) => {
        try {
            const data = await coordinatorAPI.getCoordinatorById(id);
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const createCoordinator = createAsyncThunk(
    "coordinators/createCoordinator",
    async (coordinatorData, { rejectWithValue }) => {
        try {
            const data = await coordinatorAPI.createCoordinator(coordinatorData);
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const updateCoordinator = createAsyncThunk(
    "coordinators/updateCoordinator",
    async ({ id, data: coordinatorData }, { rejectWithValue }) => {
        try {
            const data = await coordinatorAPI.updateCoordinator(id, coordinatorData);
            return data;
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);

export const deleteCoordinator = createAsyncThunk(
    "coordinators/deleteCoordinator",
    async (id, { rejectWithValue }) => {
        try {
            const data = await coordinatorAPI.deleteCoordinator(id);
            return { id, ...data };
        } catch (error) {
            return rejectWithValue(error.response?.data || error.message);
        }
    }
);
