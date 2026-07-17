import { configureStore, combineReducers } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import roomReducer from '../features/rooms/roomSlice';
import campReducer from '../features/camps/campSlice';
import zoneReducer from '../features/zones/zoneSlice';
import tenantReducer from '../features/tenants/tenantSlice';
import buildingReducer from '../features/buildings/buildingSlice';
import statusReducer from '../features/statuses/statusSlice';
import bedReducer from '../features/beds/bedSlice';
import dashboardReducer from '../features/dashboard/dashboardSlice';
import coordinatorReducer from '../features/coordinators/coordinatorSlice';
import technicianReducer from '../features/technicians/technicianSlice';
import attendanceReducer from '../features/attendance/attendanceSlice';
import roleReducer from '../features/roles/roleSlice';
import permissionReducer from '../features/permissions/permissionSlice';
import userReducer from '../features/user/userSlice';
import companyReducer from '../features/companies/companySlice';
import contractReducer from '../features/contracts/contractSlice';
import uploadReducer from '../store/slices/uploadSlice';
import countryStatesReducer from '../features/country_states/countryStatesSlice';
import guestReducer from '../features/guests/guestSlice';
import cateringReducer from '../features/catering/cateringSlice';
import { cateringApi } from '../features/catering/cateringApi';
import { cateringSyncMiddleware } from '../features/catering/cateringSyncMiddleware';
import { companyContextApi } from '../features/companyContext/companyContextApi';
import {
    persistStore, persistReducer, FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER,
} from "redux-persist";
import storage from "redux-persist/lib/storage"; // localStorage

const persistConfig = {
    key: "auth",
    storage,
    whitelist: ["user", "isAuthenticated"], // Ensure this matches state keys
}
const persistedAuthReducer = persistReducer(
    persistConfig,
    authReducer
)

const appReducer = combineReducers({
    auth: persistedAuthReducer,
    rooms: roomReducer,
    camps: campReducer,
    zones: zoneReducer,
    tenants: tenantReducer,
    buildings: buildingReducer,
    statuses: statusReducer,
    beds: bedReducer,
    dashboard: dashboardReducer,
    coordinators: coordinatorReducer,
    technicians: technicianReducer,
    attendance: attendanceReducer,
    roles: roleReducer,
    permissions: permissionReducer,
    user: userReducer,
    companies: companyReducer,
    contracts: contractReducer,
    upload: uploadReducer,
    countryStates: countryStatesReducer,
    guests: guestReducer,
    catering: cateringReducer,
    [cateringApi.reducerPath]: cateringApi.reducer,
    [companyContextApi.reducerPath]: companyContextApi.reducer,
});

const rootReducer = (state, action) => {
    // Clear all data in redux store upon logout
    if (action.type === 'auth/logoutUser/fulfilled' || action.type === 'auth/logout') {
        state = undefined;
    }
    return appReducer(state, action);
};

export const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [
                    FLUSH,
                    REHYDRATE,
                    PAUSE,
                    PERSIST,
                    PURGE,
                    REGISTER,
                ],
            },
        }).prepend(cateringSyncMiddleware.middleware).concat(cateringApi.middleware, companyContextApi.middleware),
});

export const persistor = persistStore(store);

// Catering is a frontend-only interactive module in this release. Persist its
// versioned state independently so it can later be replaced by API thunks.
