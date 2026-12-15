import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';

export type HistoryRecordType = 'SERVICE' | 'PURCHASE';
export type HistoryStatus = 'COMPLETED' | 'PAID' | 'IN_PROGRESS' | 'SCHEDULED';

export interface HistoryRecord {
    id: string;
    type: HistoryRecordType;
    title: string;
    date: string;
    carId?: string;
    carName?: string;
    status: HistoryStatus;
    totalAmount: number;
    paymentMethod: 'WALLET' | 'ON_SITE';
    items: string[];
    masterName?: string;
}

export interface ServiceBooking {
    id: string;
    carId: string;
    carName: string;
    serviceType: string;
    date: string;
    timeSlot: string;
    comment: string;
    status: 'CONFIRMED' | 'PENDING';
    createdAt: string;
}

interface ClientHistoryState {
    records: HistoryRecord[];
    bookings: ServiceBooking[];
    bookingLoading: boolean;
}

/**
 * Асинхронный thunk для отправки заявки на СТО (готов под интеграцию с API).
 */
export const submitServiceBookingAsync = createAsyncThunk<ServiceBooking, ServiceBooking>(
    'history/submitBooking',
    async (booking) => {
        await new Promise((resolve) => setTimeout(resolve, 300));
        return booking;
    }
);

const initialState: ClientHistoryState = {
    records: [
        {
            id: 'ord-8841',
            type: 'SERVICE',
            title: 'Комплексная диагностика EV + Замена тормозной жидкости',
            date: '2026-12-10',
            carId: 'car-01',
            carName: 'Tesla Model Y Dual Motor',
            status: 'IN_PROGRESS',
            totalAmount: 1450,
            paymentMethod: 'ON_SITE',
            items: ['Компьютерная диагностика EV', 'Тормозная жидкость Bosch DOT 4 HP (1L)'],
            masterName: 'Иван Сергеев',
        },
        {
            id: 'ord-8710',
            type: 'PURCHASE',
            title: 'Покупка в каталоге (2 товара)',
            date: '2026-11-28',
            carId: 'car-02',
            carName: 'Audi A6 Allroad',
            status: 'PAID',
            totalAmount: 1560,
            paymentMethod: 'WALLET',
            items: [
                'Liqui Moly Top Tec 4200 5W-30 (5L) × 1',
                'Полотенце для сушки кузова Twisted Pile × 1',
            ],
        },
        {
            id: 'ord-8520',
            type: 'SERVICE',
            title: 'Плановое ТО 110 000 км',
            date: '2026-10-15',
            carId: 'car-02',
            carName: 'Audi A6 Allroad',
            status: 'COMPLETED',
            totalAmount: 3200,
            paymentMethod: 'ON_SITE',
            items: ['Замена масла ДВС', 'Диагностика ходовой части', 'Проверка АКБ'],
            masterName: 'Иван Сергеев',
        },
    ],
    bookings: [],
    bookingLoading: false,
};

export const clientHistorySlice = createSlice({
    name: 'history',
    initialState,
    reducers: {
        addPurchaseRecord: (state, action: PayloadAction<HistoryRecord>) => {
            state.records.unshift(action.payload);
        },
        addServiceBooking: (state, action: PayloadAction<ServiceBooking>) => {
            state.bookings.unshift(action.payload);
            state.records.unshift({
                id: action.payload.id,
                type: 'SERVICE',
                title: `Запись на СТО: ${action.payload.serviceType}`,
                date: action.payload.date,
                carId: action.payload.carId,
                carName: action.payload.carName,
                status: 'SCHEDULED',
                totalAmount: 0,
                paymentMethod: 'ON_SITE',
                items: [
                    `Время: ${action.payload.timeSlot}`,
                    ...(action.payload.comment ? [`Комментарий: ${action.payload.comment}`] : []),
                ],
            });
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(submitServiceBookingAsync.pending, (state) => {
                state.bookingLoading = true;
            })
            .addCase(submitServiceBookingAsync.fulfilled, (state, action) => {
                state.bookingLoading = false;
                state.bookings.unshift(action.payload);
                state.records.unshift({
                    id: action.payload.id,
                    type: 'SERVICE',
                    title: `Запись на СТО: ${action.payload.serviceType}`,
                    date: action.payload.date,
                    carId: action.payload.carId,
                    carName: action.payload.carName,
                    status: 'SCHEDULED',
                    totalAmount: 0,
                    paymentMethod: 'ON_SITE',
                    items: [
                        `Время: ${action.payload.timeSlot}`,
                        ...(action.payload.comment
                            ? [`Комментарий: ${action.payload.comment}`]
                            : []),
                    ],
                });
            })
            .addCase(submitServiceBookingAsync.rejected, (state) => {
                state.bookingLoading = false;
            });
    },
});

export const { addPurchaseRecord, addServiceBooking } = clientHistorySlice.actions;

export default clientHistorySlice.reducer;
