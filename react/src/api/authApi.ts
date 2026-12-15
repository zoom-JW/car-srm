import { Car } from '../data/mockData';

const API_BASE = import.meta.env.VITE_API_URL || '';

export type AuthMethod = 'email' | 'phone';

export interface ServerUser {
    id: string;
    firstName: string;
    lastName: string;
    name: string;
    login: string;
    email: string;
    phone: string;
    authMethod: AuthMethod;
    age: number;
    role: 'client' | 'worker' | 'admin';
    cars: Car[];
}

export const normalizeUaPhone = (value: string): string =>
    value.trim().replace(/[\s\-()]/g, '');

export const isValidUaPhone = (value: string): boolean =>
    /^\+380\d{9}$/.test(normalizeUaPhone(value));

const requestJson = async <T>(path: string, options: RequestInit = {}): Promise<T> => {
    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(options.headers || {}),
        },
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.message || `Ошибка запроса (${response.status})`);
    }
    return data as T;
};

export interface RegisterRequest {
    authMethod: AuthMethod;
    firstName: string;
    lastName: string;
    login: string;
    email?: string;
    phone?: string;
    password: string;
    car?: Car;
}

export interface LoginRequest {
    authMethod: AuthMethod;
    email?: string;
    phone?: string;
    password: string;
}

export interface UpdateProfileRequest {
    name?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    cars?: Car[];
}

export const apiRegister = (payload: RegisterRequest) =>
    requestJson<{ message: string; user: ServerUser }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

export const apiLogin = (payload: LoginRequest) =>
    requestJson<{ message: string; user: ServerUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
    });

export const apiGetMe = () =>
    requestJson<{ user: ServerUser; theme: string }>('/auth/me', {
        method: 'GET',
    });

export const apiUpdateMe = (payload: UpdateProfileRequest) =>
    requestJson<{ message: string; user: ServerUser }>('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify(payload),
    });

export const apiLogout = () =>
    requestJson<{ message: string }>('/auth/logout', {
        method: 'POST',
    });
