import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Car, ClientUser, MOCK_TOKENS } from '../data/mockData';
import { currentUser } from '../api/CreateUsers';
import { AuthMethod, ServerUser } from '../api/authApi';
import { getLoyaltyInfo } from '../utils/loyalty';

export interface NotificationSettings {
    serviceReminders: boolean;
    repairStatusUpdates: boolean;
    promotions: boolean;
}

interface AuthState {
    user: ClientUser | null;
    token: string | null;
    isAuthenticated: boolean;
    authMethod: AuthMethod;
    selectedCarId: string | null;
    walletBalance: number;
    bonusPoints: number;
    totalSpent: number;
    login: string;
    notifications: NotificationSettings;
}

const initialState: AuthState = {
    user: currentUser,
    token: MOCK_TOKENS.CLIENT,
    isAuthenticated: true,
    authMethod: 'email',
    selectedCarId: currentUser.cars[0]?.id ?? null,
    walletBalance: 2500,
    bonusPoints: 350,
    totalSpent: 14500,
    login: 'andrey_m',
    notifications: {
        serviceReminders: true,
        repairStatusUpdates: true,
        promotions: false,
    },
};

export interface RegisterPayload {
    firstName: string;
    lastName: string;
    login: string;
    email: string;
    phone?: string;
    car?: Car;
}

export interface UpdateProfilePayload {
    name?: string;
    email?: string;
    phone?: string;
    login?: string;
    notifications?: Partial<NotificationSettings>;
}

export const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setAuthUser: (state, action: PayloadAction<ServerUser>) => {
            const srv = action.payload;
            const cars = Array.isArray(srv.cars) ? srv.cars : [];
            state.user = {
                id: srv.id,
                name: srv.name,
                email: srv.email || '',
                phone: srv.phone || '',
                role: 'client',
                discountRate: state.user?.discountRate ?? 0,
                cars,
            };
            state.login = srv.login || state.login;
            state.authMethod = srv.authMethod || 'email';
            state.isAuthenticated = true;
            state.selectedCarId = cars[0]?.id ?? null;
        },
        selectCar: (state, action: PayloadAction<string>) => {
            state.selectedCarId = action.payload;
        },
        loginMock: (state, action: PayloadAction<{ emailOrPhone: string }>) => {
            state.user = {
                ...currentUser,
                email: action.payload.emailOrPhone.includes('@')
                    ? action.payload.emailOrPhone
                    : currentUser.email,
                phone: !action.payload.emailOrPhone.includes('@')
                    ? action.payload.emailOrPhone
                    : currentUser.phone,
            };
            state.token = MOCK_TOKENS.CLIENT;
            state.isAuthenticated = true;
            state.selectedCarId = state.user.cars[0]?.id ?? null;
        },
        registerUser: (state, action: PayloadAction<RegisterPayload>) => {
            const { firstName, lastName, login, email, phone, car } = action.payload;
            const newCars = car ? [car] : [];
            state.user = {
                id: `usr-${Date.now()}`,
                name: `${firstName} ${lastName}`.trim(),
                email,
                phone: phone || '',
                role: 'client',
                discountRate: 0,
                cars: newCars,
            };
            state.login = login;
            state.token = MOCK_TOKENS.CLIENT;
            state.isAuthenticated = true;
            state.selectedCarId = newCars[0]?.id ?? null;
            state.walletBalance = 0;
            state.bonusPoints = 100; // Приветственные бонусы
            state.totalSpent = 0;
        },
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.selectedCarId = null;
        },
        updateProfile: (state, action: PayloadAction<UpdateProfilePayload>) => {
            if (!state.user) return;
            if (action.payload.name !== undefined) state.user.name = action.payload.name;
            if (action.payload.email !== undefined) state.user.email = action.payload.email;
            if (action.payload.phone !== undefined) state.user.phone = action.payload.phone;
            if (action.payload.login !== undefined) state.login = action.payload.login;
            if (action.payload.notifications) {
                state.notifications = {
                    ...state.notifications,
                    ...action.payload.notifications,
                };
            }
        },
        addCar: (state, action: PayloadAction<Car>) => {
            if (!state.user) return;
            state.user.cars.push(action.payload);
            if (!state.selectedCarId) {
                state.selectedCarId = action.payload.id;
            }
        },
        removeCar: (state, action: PayloadAction<string>) => {
            if (!state.user) return;
            state.user.cars = state.user.cars.filter((c) => c.id !== action.payload);
            if (state.selectedCarId === action.payload) {
                state.selectedCarId = state.user.cars[0]?.id ?? null;
            }
        },
        topUpWallet: (state, action: PayloadAction<number>) => {
            if (action.payload > 0) {
                state.walletBalance += action.payload;
            }
        },
        spendFromWallet: (state, action: PayloadAction<number>) => {
            if (action.payload > 0 && state.walletBalance >= action.payload) {
                state.walletBalance -= action.payload;
            }
        },
        addSpentAmount: (state, action: PayloadAction<number>) => {
            if (action.payload > 0) {
                state.totalSpent += action.payload;
                if (state.user) {
                    const { currentTier } = getLoyaltyInfo(state.totalSpent);
                    state.user.discountRate = currentTier.discount;
                }
            }
        },
    },
});

export const {
    setAuthUser,
    selectCar,
    loginMock,
    registerUser,
    logout,
    updateProfile,
    addCar,
    removeCar,
    topUpWallet,
    spendFromWallet,
    addSpentAmount,
} = authSlice.actions;

export default authSlice.reducer;
