import { configureStore } from "@reduxjs/toolkit";
import { searchApi } from "./services/searchService";
import activitySlice from "./slices/activitySlice";

export const store = configureStore({
    reducer: {
        [searchApi.reducerPath]: searchApi.reducer,
        activity: activitySlice.reducer
    },
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(searchApi.middleware)
})