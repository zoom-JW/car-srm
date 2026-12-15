import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAppDispatch } from '../../../store/hooks';
import { setAuthUser } from '../../../store/authSlice';
import { apiLogin, AuthMethod, isValidUaPhone, normalizeUaPhone } from '../../../api/authApi';

export const LoginForm: React.FC = () => {
    const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const redirectTarget = searchParams.get('redirect') || '/client-ob';

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        if (authMethod === 'phone' && !isValidUaPhone(phone)) {
            setError('Введите корректный номер Украины: +380XXXXXXXXX');
            return;
        }

        try {
            setLoading(true);
            const res = await apiLogin({
                authMethod,
                email: authMethod === 'email' ? email.trim() : undefined,
                phone: authMethod === 'phone' ? normalizeUaPhone(phone) : undefined,
                password,
            });
            dispatch(setAuthUser(res.user));
            navigate(redirectTarget);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ошибка входа');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md w-full mx-auto p-6 bg-white rounded-xl shadow-lg border border-gray-100">
            <h2 className="text-2xl font-bold text-gray-800 text-center mb-2">
                {redirectTarget === '/booking' ? 'Войдите для записи на сервис' : 'Вход в личный кабинет'}
            </h2>
            <p className="text-sm text-gray-500 text-center mb-4">
                {authMethod === 'email'
                    ? 'Введите email и пароль для продолжения'
                    : 'Введите номер телефона (+380) и пароль для продолжения'}
            </p>

            {/* Переключатель способа входа */}
            <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg mb-5">
                <button
                    type="button"
                    onClick={() => {
                        setAuthMethod('email');
                        setError('');
                    }}
                    className={`py-2 text-sm font-semibold rounded-md transition ${
                        authMethod === 'email'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                    }`}
                >
                    Email
                </button>
                <button
                    type="button"
                    onClick={() => {
                        setAuthMethod('phone');
                        setError('');
                    }}
                    className={`py-2 text-sm font-semibold rounded-md transition ${
                        authMethod === 'phone'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-gray-600 hover:text-gray-800'
                    }`}
                >
                    Телефон
                </button>
            </div>

            {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                {authMethod === 'email' ? (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="user@example.com"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                        />
                    </div>
                ) : (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Номер телефона (Украина)
                        </label>
                        <input
                            type="tel"
                            required
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+380 67 123 45 67"
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                        Пароль
                    </label>
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    />
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold rounded-lg transition duration-200 shadow-sm"
                >
                    {loading ? 'Вход...' : 'Войти'}
                </button>
            </form>

            <div className="mt-6 text-center text-sm text-gray-600">
                Ещё нет аккаунта?{' '}
                <Link
                    to={`/register?redirect=${encodeURIComponent(redirectTarget)}`}
                    className="text-blue-600 font-semibold hover:underline"
                >
                    Зарегистрироваться
                </Link>
            </div>
        </div>
    );
};
