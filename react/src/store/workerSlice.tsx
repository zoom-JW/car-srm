import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
    mockWarehouseParts,
    mockWorkersList,
    mockWorkerTasks,
    WarehousePartCategory,
    WorkerProfileOption,
    WorkerTask,
    WorkerTaskStatus,
    WorkerWarehousePart,
} from '../data/mockWorkerData';

export interface RestockDraftItem {
    id: string;
    article: string;
    name: string;
    categoryLabel: string;
    price: number;
    quantity: number;
}

export interface RestockRequest {
    id: string;
    createdAt: string;
    workerName: string;
    comment: string;
    status: 'PENDING_ADMIN' | 'APPROVED';
    items: RestockDraftItem[];
    totalAmount: number;
}

interface WorkerState {
    activeWorker: WorkerProfileOption;
    selectedDate: string;
    tasks: WorkerTask[];
    warehouseParts: WorkerWarehousePart[];
    warehouseLoading: boolean;
    selectedBrand: string;
    selectedModel: string;
    selectedCategory: 'ALL' | WarehousePartCategory;
    warehouseSearch: string;
    restockDraft: RestockDraftItem[];
    restockRequests: RestockRequest[];
    restockSubmitting: boolean;
}

const getTodayIso = (): string => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
};

/**
 * Асинхронный thunk для загрузки деталей склада (готов под запрос к БД).
 */
export const fetchWarehouseParts = createAsyncThunk<WorkerWarehousePart[]>(
    'worker/fetchWarehouseParts',
    async () => {
        await new Promise((resolve) => setTimeout(resolve, 200));
        return mockWarehouseParts;
    }
);

/**
 * Асинхронный thunk для отправки сгруппированной заявки на дозакупку админу.
 */
export const submitRestockRequestAsync = createAsyncThunk<
    RestockRequest,
    { comment: string; workerName: string; items: RestockDraftItem[] }
>('worker/submitRestock', async ({ comment, workerName, items }) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return {
        id: `req-${Date.now().toString().slice(-4)}`,
        createdAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        workerName,
        comment,
        status: 'PENDING_ADMIN',
        items,
        totalAmount,
    };
});

const initialState: WorkerState = {
    activeWorker: mockWorkersList[0],
    selectedDate: getTodayIso(),
    tasks: mockWorkerTasks,
    warehouseParts: mockWarehouseParts,
    warehouseLoading: false,
    selectedBrand: 'ALL',
    selectedModel: 'ALL',
    selectedCategory: 'ALL',
    warehouseSearch: '',
    restockDraft: [],
    restockRequests: [],
    restockSubmitting: false,
};

export const workerSlice = createSlice({
    name: 'worker',
    initialState,
    reducers: {
        setActiveWorker: (state, action: PayloadAction<string>) => {
            const found = mockWorkersList.find((w) => w.id === action.payload);
            if (found) {
                state.activeWorker = found;
            }
        },
        selectWorkerDate: (state, action: PayloadAction<string>) => {
            state.selectedDate = action.payload;
        },
        updateWorkerTaskStatus: (
            state,
            action: PayloadAction<{ taskId: string; status: WorkerTaskStatus }>
        ) => {
            const task = state.tasks.find((t) => t.id === action.payload.taskId);
            if (task) {
                task.status = action.payload.status;
            }
        },
        setWarehouseBrand: (state, action: PayloadAction<string>) => {
            state.selectedBrand = action.payload;
            state.selectedModel = 'ALL'; // Сбрасываем модель при смене марки
        },
        setWarehouseModel: (state, action: PayloadAction<string>) => {
            state.selectedModel = action.payload;
        },
        setWarehouseCategory: (
            state,
            action: PayloadAction<'ALL' | WarehousePartCategory>
        ) => {
            state.selectedCategory = action.payload;
        },
        setWarehouseSearch: (state, action: PayloadAction<string>) => {
            state.warehouseSearch = action.payload;
        },
        addToRestock: (state, action: PayloadAction<WorkerWarehousePart>) => {
            const existing = state.restockDraft.find((i) => i.id === action.payload.id);
            if (existing) {
                existing.quantity += 1;
            } else {
                state.restockDraft.push({
                    id: action.payload.id,
                    article: action.payload.article,
                    name: action.payload.name,
                    categoryLabel: action.payload.categoryLabel,
                    price: action.payload.price,
                    quantity: 1,
                });
            }
        },
        updateRestockQty: (
            state,
            action: PayloadAction<{ id: string; delta: number }>
        ) => {
            const existing = state.restockDraft.find((i) => i.id === action.payload.id);
            if (!existing) return;
            const next = existing.quantity + action.payload.delta;
            if (next <= 0) {
                state.restockDraft = state.restockDraft.filter(
                    (i) => i.id !== action.payload.id
                );
            } else {
                existing.quantity = next;
            }
        },
        removeFromRestock: (state, action: PayloadAction<string>) => {
            state.restockDraft = state.restockDraft.filter((i) => i.id !== action.payload);
        },
        addCustomRestockItem: (
            state,
            action: PayloadAction<{
                name: string;
                article: string;
                categoryLabel: string;
                quantity: number;
                price: number;
            }>
        ) => {
            state.restockDraft.push({
                id: `custom-${Date.now()}`,
                ...action.payload,
            });
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchWarehouseParts.pending, (state) => {
                state.warehouseLoading = true;
            })
            .addCase(fetchWarehouseParts.fulfilled, (state, action) => {
                state.warehouseLoading = false;
                state.warehouseParts = action.payload;
            })
            .addCase(fetchWarehouseParts.rejected, (state) => {
                state.warehouseLoading = false;
            })
            .addCase(submitRestockRequestAsync.pending, (state) => {
                state.restockSubmitting = true;
            })
            .addCase(submitRestockRequestAsync.fulfilled, (state, action) => {
                state.restockSubmitting = false;
                state.restockRequests.unshift(action.payload);
                state.restockDraft = [];
            })
            .addCase(submitRestockRequestAsync.rejected, (state) => {
                state.restockSubmitting = false;
            });
    },
});

export const {
    setActiveWorker,
    selectWorkerDate,
    updateWorkerTaskStatus,
    setWarehouseBrand,
    setWarehouseModel,
    setWarehouseCategory,
    setWarehouseSearch,
    addToRestock,
    updateRestockQty,
    removeFromRestock,
    addCustomRestockItem,
} = workerSlice.actions;

export default workerSlice.reducer;
