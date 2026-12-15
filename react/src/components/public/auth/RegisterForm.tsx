import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Car, CheckCircle2, Plus } from 'lucide-react';
import { useAppDispatch } from '../../../store/hooks';
import { setAuthUser } from '../../../store/authSlice';
import { apiRegister, AuthMethod, isValidUaPhone, normalizeUaPhone } from '../../../api/authApi';
import { Car as CarType, DrivetrainType } from '../../../data/mockData';

interface Step1Data {
    firstName: string;
    lastName: string;
    login: string;
    email: string;
    phone: string;
    password: string;
}

interface Step2Data {
    phone: string;
    email: string;
    addCarNow: boolean;
    brand: string;
    model: string;
    licensePlate: string;
    manufactureYear: string;
    drivetrain: DrivetrainType;
}

export const RegisterForm: React.FC = () => {
    const [step, setStep] = useState<1 | 2>(1);
    const [authMethod, setAuthMethod] = useState<AuthMethod>('email');
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);

    const [step1, setStep1] = useState<Step1Data>({
        firstName: '',
        lastName: '',
        login: '',
        email: '',
        phone: '',
        password: '',
    });

    const [step2, setStep2] = useState<Step2Data>({
        phone: '',
        email: '',
        addCarNow: false,
        brand: '',
        model: '',
        licensePlate: '',
        manufactureYear: String(new Date().getFullYear()),
        drivetrain: 'ICE',
    });

    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const redirectTarget = searchParams.get('redirect') || '/client-ob';

    const handleStep1Change = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setStep1((prev) => ({ ...prev, [name]: value }));
        if (error) setError('');
    };

    const handleStep2Change = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setStep2((prev) => ({ ...prev, [name]: value }));
    };

    const handleNextStep = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (
            !step1.firstName.trim() ||
            !step1.lastName.trim() ||
            !step1.login.trim() ||
            step1.password.length < 4
        ) {
            setError('Заполните все обязательные поля (пароль минимум 4 символа)');
            return;
        }
        if (authMethod === 'email' && !step1.email.trim()) {
            setError('Укажите корректный email');
            return;
        }
        if (authMethod === 'phone' && !isValidUaPhone(step1.phone)) {
            setError('Укажите корректный номер Украины (+380XXXXXXXXX)');
            return;
        }
        setError('');
        setStep(2);
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError('');

        const finalEmail = (authMethod === 'email' ? step1.email : step2.email).trim();
        const rawPhone = (authMethod === 'phone' ? step1.phone : step2.phone).trim();
        if (rawPhone && !isValidUaPhone(rawPhone)) {
            setError('Телефон должен быть в формате Украины: +380XXXXXXXXX');
            return;
        }

        let newCar: CarType | undefined;
        if (step2.addCarNow && step2.brand.trim() && step2.model.trim()) {
            newCar = {
                id: `car-${Date.now()}`,
                brand: step2.brand.trim(),
                model: step2.model.trim(),
                manufactureYear: Number(step2.manufactureYear) || new Date().getFullYear(),
                licensePlate: step2.licensePlate.trim() || 'Не указан',
                vinNumber: 'Будет добавлен позже',
                mileage: 0,
                engineSpecs:
                    step2.drivetrain === 'EV'
                        ? {
                              drivetrain: 'EV',
                              batteryCapacityKwh: 75,
                              driveType: 'AWD',
                              coolantType: ['EV Antifreeze'],
                          }
                        : {
                              drivetrain: 'ICE',
                              fuelType: 'GASOIL',
                              volumeLiters: 2.0,
                              oilCapacityLiters: 5.0,
                              recommendedOilGrade: ['5W-30'],
                          },
            };
        }

        try {
            setLoading(true);
            const res = await apiRegister({
                authMethod,
                firstName: step1.firstName.trim(),
                lastName: step1.lastName.trim(),
                login: step1.login.trim(),
                email: finalEmail || undefined,
                phone: rawPhone ? normalizeUaPhone(rawPhone) : undefined,
                password: step1.password,
                car: newCar,
            });
            dispatch(setAuthUser(res.user));
            navigate(redirectTarget);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Ошибка регистрации');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md w-full mx-auto p-6 bg-white rounded-xl shadow-lg border border-gray-100 text-gray-800">
            {/* Индикатор шагов */}
            <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600">
                    Шаг {step} из 2
                </span>
                <div className="flex gap-1.5">
                    <span className={`h-1.5 w-8 rounded-full ${step >= 1 ? 'bg-blue-600' : 'bg-gray-200'}`} />
                    <span className={`h-1.5 w-8 rounded-full ${step >= 2 ? 'bg-blue-600' : 'bg-gray-200'}`} />
                </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 text-center mb-1">
                {step === 1 ? 'Регистрация клиента' : 'Дополнительные данные'}
            </h2>
            <p className="text-sm text-gray-500 text-center mb-4">
                {step === 1
                    ? 'Выберите способ регистрации и введите обязательные данные'
                    : authMethod === 'email'
                      ? 'Укажите телефон (+380) и при желании добавьте автомобиль'
                      : 'Укажите email и при желании добавьте автомобиль'}
            </p>

            {step === 1 && (
                <div className="grid grid-cols-2 gap-1 p-1 bg-gray-100 rounded-lg mb-4">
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
            )}

            {error && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-600 font-medium">
                    {error}
                </div>
            )}

            {step === 1 ? (
                <form onSubmit={handleNextStep} className="space-y-3.5">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Имя <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="firstName"
                                required
                                value={step1.firstName}
                                onChange={handleStep1Change}
                                placeholder="Иван"
                                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Фамилия <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="lastName"
                                required
                                value={step1.lastName}
                                onChange={handleStep1Change}
                                placeholder="Иванов"
                                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Логин <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            name="login"
                            required
                            value={step1.login}
                            onChange={handleStep1Change}
                            placeholder="ivan_ivanov"
                            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                        />
                    </div>

                    {authMethod === 'email' ? (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                required
                                value={step1.email}
                                onChange={handleStep1Change}
                                placeholder="ivan@example.com"
                                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                            />
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Номер телефона (Украина) <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                required
                                value={step1.phone}
                                onChange={handleStep1Change}
                                placeholder="+380 67 123 45 67"
                                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                            />
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Пароль <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="password"
                            name="password"
                            required
                            value={step1.password}
                            onChange={handleStep1Change}
                            placeholder="Минимум 4 символа"
                            className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition duration-200 shadow-sm mt-2 flex items-center justify-center gap-2"
                    >
                        Далее <ArrowRight size={16} />
                    </button>
                </form>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    {authMethod === 'email' ? (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Номер телефона (Украина){' '}
                                <span className="text-gray-400 font-normal">(необязательно)</span>
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={step2.phone}
                                onChange={handleStep2Change}
                                placeholder="+380 67 123 45 67"
                                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                            />
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email <span className="text-gray-400 font-normal">(необязательно)</span>
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={step2.email}
                                onChange={handleStep2Change}
                                placeholder="ivan@example.com"
                                className="w-full px-3.5 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-sm"
                            />
                        </div>
                    )}

                    {/* Переключатель добавления автомобиля */}
                    <div className="pt-2 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={() => setStep2((prev) => ({ ...prev, addCarNow: !prev.addCarNow }))}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-semibold transition ${
                                step2.addCarNow
                                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                                    : 'border-dashed border-gray-300 text-gray-600 hover:border-gray-400 hover:bg-gray-50'
                            }`}
                        >
                            <span className="flex items-center gap-2">
                                <Car size={18} />
                                {step2.addCarNow ? 'Автомобиль будет добавлен' : 'Добавить автомобиль сейчас'}
                            </span>
                            <Plus size={16} className={`transition-transform ${step2.addCarNow ? 'rotate-45' : ''}`} />
                        </button>
                        <p className="text-[11px] text-gray-400 mt-1.5">
                            Вы всегда сможете добавить или изменить автомобиль позже в личном кабинете.
                        </p>

                        {step2.addCarNow && (
                            <div className="mt-3 space-y-3 bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                                <div className="grid grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                            Марка *
                                        </label>
                                        <input
                                            type="text"
                                            name="brand"
                                            required={step2.addCarNow}
                                            value={step2.brand}
                                            onChange={handleStep2Change}
                                            placeholder="Tesla"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                            Модель *
                                        </label>
                                        <input
                                            type="text"
                                            name="model"
                                            required={step2.addCarNow}
                                            value={step2.model}
                                            onChange={handleStep2Change}
                                            placeholder="Model Y"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                            Гос. номер
                                        </label>
                                        <input
                                            type="text"
                                            name="licensePlate"
                                            value={step2.licensePlate}
                                            onChange={handleStep2Change}
                                            placeholder="C AB 123"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium text-gray-700 mb-1">
                                            Год выпуска
                                        </label>
                                        <input
                                            type="number"
                                            name="manufactureYear"
                                            value={step2.manufactureYear}
                                            onChange={handleStep2Change}
                                            min="1970"
                                            max="2030"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-medium text-gray-700 mb-1">
                                        Тип двигателя
                                    </label>
                                    <select
                                        name="drivetrain"
                                        value={step2.drivetrain}
                                        onChange={handleStep2Change}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                                    >
                                        <option value="ICE">ДВС (Бензин / Дизель)</option>
                                        <option value="EV">Электромобиль (EV)</option>
                                    </select>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="flex gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="px-4 py-3 border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold rounded-lg transition text-sm flex items-center gap-1.5"
                        >
                            <ArrowLeft size={16} /> Назад
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-3 px-4 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white font-semibold rounded-lg transition duration-200 shadow-sm text-sm flex items-center justify-center gap-2"
                        >
                            <CheckCircle2 size={16} />
                            {loading
                                ? 'Регистрация...'
                                : step2.addCarNow
                                  ? 'Зарегистрироваться'
                                  : 'Завершить (авто позже)'}
                        </button>
                    </div>
                </form>
            )}

            <div className="mt-6 text-center text-sm text-gray-600">
                Уже есть аккаунт?{' '}
                <Link
                    to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
                    className="text-blue-600 font-semibold hover:underline"
                >
                    Войти
                </Link>
            </div>
        </div>
    );
};
