import { configureStore } from '@reduxjs/toolkit';
import catalogReduser from './clientCatalogSlice';
import authReducer from './authSlice';
import historyReducer from './clientHistorySlice';
import workerReducer from './workerSlice';

export const store = configureStore({
  reducer: {
    catalog: catalogReduser,
    auth: authReducer,
    history: historyReducer,
    worker: workerReducer,
  },
});

// Типы для использования в хуках
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

