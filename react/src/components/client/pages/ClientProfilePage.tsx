import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Wallet,
    Gift,
    User,
    Car,
    Bell,
    LogOut,
    Plus,
    Trash2,
    Save,
    CheckCircle2,
    Shield,
    Award,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
    addCar,
    logout,
    removeCar,
    setAuthUser,
    topUpWallet,
    updateProfile,
} from '../../../store/authSlice';
import { apiLogout, apiUpdateMe, isValidUaPhone, normalizeUaPhone } from '../../../api/authApi';
import { DrivetrainType } from '../../../data/mockData';
import { getLoyaltyInfo, LOYALTY_TIERS } from '../../../utils/loyalty';

export const ClientProfilePage: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { user, walletBalance, bonusPoints, totalSpent, login, authMethod, notifications } = useAppSelector(
        (state) => state.auth
    );

    const loyalty = useMemo(() => getLoyaltyInfo(totalSpent), [totalSpent]);

    const [name, setName] = useState(user?.name || '');
    const [userLogin] = useState(login || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [profileError, setProfileError] = useState('');
    const [savedToast, setSavedToast] = useState(false);

    const [customAmount, setCustomAmount] = useState('');

    // Форма добавления нового авто
    const [isAddingCar, setIsAddingCar] = useState(false);
    const [brand, setBrand] = useState('');
    const [model, setModel] = useState('');
    const [licensePlate, setLicensePlate] = useState('');
    const [year, setYear] = useState(String(new Date().getFullYear()));
    const [drivetrain, setDrivetrain] = useState<DrivetrainType>('ICE');

    if (!user) {
        return (
            <main className="max-w-4xl mx-auto px-4 mt-6">
                <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 text-center space-y-4">
                    <p className="text-slate-300">Вы не авторизованы.</p>
                    <button
                        onClick={() => navigate('/login')}
                        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold rounded-xl transition"
                    >
                        Войти в аккаунт
                    </button>
                </div>
            </main>
        );
    }

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setProfileError('');

        const trimmedPhone = phone.trim();
        if (authMethod !== 'phone' && trimmedPhone && !isValidUaPhone(trimmedPhone)) {
            setProfileError('Телефон должен быть в формате Украины: +380XXXXXXXXX');
            return;
        }

        try {
            const res = await apiUpdateMe({
                name: name.trim(),
                ...(authMethod === 'phone' ? { email: email.trim() } : {}),
                ...(authMethod === 'email' && trimmedPhone ? { phone: normalizeUaPhone(trimmedPhone) } : {}),
            });
            dispatch(setAuthUser(res.user));
            setSavedToast(true);
            setTimeout(() => setSavedToast(false), 2500);
        } catch (err) {
            setProfileError(err instanceof Error ? err.message : 'Ошибка сохранения профиля');
        }
    };

    const handleTopUp = (amount: number) => {
        if (amount > 0) {
            dispatch(topUpWallet(amount));
        }
    };

    const handleAddCar = (e: React.FormEvent) => {
        e.preventDefault();
        if (!brand.trim() || !model.trim()) return;

        dispatch(
            addCar({
                id: `car-${Date.now()}`,
                brand: brand.trim(),
                model: model.trim(),
                manufactureYear: Number(year) || new Date().getFullYear(),
                licensePlate: licensePlate.trim() || 'Без номера',
                vinNumber: 'Уточняется',
                mileage: 0,
                engineSpecs:
                    drivetrain === 'EV'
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
            })
        );

        setBrand('');
        setModel('');
        setLicensePlate('');
        setIsAddingCar(false);
    };

    const handleLogout = async () => {
        try {
            await apiLogout();
        } catch {
            // Игнорируем сетевую ошибку при очистке локальной сессии
        }
        dispatch(logout());
        navigate('/');
    };

    return (
        <main className="max-w-4xl mx-auto px-4 mt-6 space-y-6">
            {/* Шапка профиля */}
            <section className="bg-gradient-to-br from-slate-900 to-[#131C31] border border-slate-800 rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
                <div className="flex items-center gap-4">
                    <img
                        src={
                            user.avatar ||
                            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'
                        }
                        alt={user.name}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-700"
                    />
                    <div>
                        <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-xl font-extrabold text-white">{user.name}</h1>
                            <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${loyalty.currentTier.badgeClass}`}
                            >
                                <Shield size={11} /> {loyalty.currentTier.label} • Скидка {loyalty.currentTier.discount}%
                            </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">@{login} • {user.email}</p>
                    </div>
                </div>

                <button
                    onClick={handleLogout}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition"
                >
                    <LogOut size={15} /> Выйти
                </button>
            </section>

            {/* Кошелёк и бонусы */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
                                <Wallet size={20} />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">Кошелёк клиента</p>
                                <p className="text-2xl font-extrabold text-white">{walletBalance} MDL</p>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                        {[500, 1000, 2000].map((amt) => (
                            <button
                                key={amt}
                                type="button"
                                onClick={() => handleTopUp(amt)}
                                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
                            >
                                +{amt}
                            </button>
                        ))}
                        <div className="flex items-center gap-1.5 flex-1 min-w-[140px]">
                            <input
                                type="number"
                                min="1"
                                value={customAmount}
                                onChange={(e) => setCustomAmount(e.target.value)}
                                placeholder="Сумма"
                                className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    handleTopUp(Number(customAmount));
                                    setCustomAmount('');
                                }}
                                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition shrink-0"
                            >
                                Пополнить
                            </button>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
                            <Gift size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-400">Бонусные баллы</p>
                            <p className="text-2xl font-extrabold text-white">{bonusPoints} баллов</p>
                        </div>
                    </div>
                    <p className="text-xs text-slate-400 pt-3 border-t border-slate-800 mt-4">
                        Начисляются за каждый заказ-наряд и покупки в каталоге. Можно оплачивать до 20% стоимости услуг.
                    </p>
                </div>
            </section>

            {/* Статус клиента и шкала лояльности */}
            <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400">
                            <Award size={20} />
                        </div>
                        <div>
                            <h2 className="text-sm font-bold text-white">
                                Программа лояльности: {loyalty.currentTier.label}
                            </h2>
                            <p className="text-xs text-slate-400">
                                Потрачено всего:{' '}
                                <span className="text-white font-semibold">
                                    {totalSpent.toLocaleString('ru-RU')} MDL
                                </span>
                                {loyalty.nextTier
                                    ? ` • До статуса «${loyalty.nextTier.label}» осталось ${loyalty.remainingToNext.toLocaleString('ru-RU')} MDL`
                                    : ' • Достигнут максимальный уровень!'}
                            </p>
                        </div>
                    </div>
                    <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border self-start sm:self-center ${loyalty.currentTier.badgeClass}`}
                    >
                        Ваша скидка: {loyalty.currentTier.discount}%
                    </span>
                </div>

                {/* Цветная полоска прогресса с цифрами */}
                <div className="space-y-2">
                    <div className="relative h-3.5 w-full rounded-full bg-slate-950 border border-slate-800 overflow-hidden">
                        <div
                            className={`h-full rounded-full bg-gradient-to-r ${loyalty.currentTier.barGradient} transition-all duration-500`}
                            style={{ width: `${loyalty.progressPercent}%` }}
                        />
                    </div>

                    <div className="grid grid-cols-5 text-[10px] sm:text-xs font-mono text-slate-400">
                        {LOYALTY_TIERS.map((tier, index) => {
                            const reached = totalSpent >= tier.minSpent;
                            return (
                                <div
                                    key={tier.id}
                                    className={`${
                                        index === 0
                                            ? 'text-left'
                                            : index === LOYALTY_TIERS.length - 1
                                              ? 'text-right'
                                              : 'text-center'
                                    }`}
                                >
                                    <span className={reached ? 'text-white font-bold' : 'text-slate-500'}>
                                        {tier.minSpent.toLocaleString('ru-RU')}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Карточки уровней */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                    {LOYALTY_TIERS.filter((t) => t.id !== 'START').map((tier) => {
                        const isCurrent = loyalty.currentTier.id === tier.id;
                        const isReached = totalSpent >= tier.minSpent;
                        return (
                            <div
                                key={tier.id}
                                className={`p-3 rounded-xl border transition ${
                                    isCurrent
                                        ? 'border-blue-500/60 bg-blue-500/10'
                                        : isReached
                                          ? 'border-slate-700 bg-slate-950/70'
                                          : 'border-slate-800/80 bg-slate-950/30 opacity-65'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-white">{tier.label}</span>
                                    <span className="text-xs font-extrabold text-emerald-400">
                                        {tier.discount}%
                                    </span>
                                </div>
                                <p className="text-[11px] text-slate-400 mt-1">
                                    от {tier.minSpent.toLocaleString('ru-RU')} MDL
                                </p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Редактирование профиля */}
            <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        <User size={18} className="text-blue-400" /> Редактирование профиля
                    </h2>
                    {savedToast && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                            <CheckCircle2 size={14} /> Сохранено
                        </span>
                    )}
                </div>

                {profileError && (
                    <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400">
                        {profileError}
                    </div>
                )}

                <form onSubmit={handleSaveProfile} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">Имя и Фамилия</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white outline-none focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">
                            Логин <span className="text-slate-500">(основной — изменить нельзя)</span>
                        </label>
                        <input
                            type="text"
                            value={userLogin}
                            disabled
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950/50 border border-slate-800 text-sm text-slate-400 cursor-not-allowed outline-none"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">
                            Email{' '}
                            {authMethod === 'email' && (
                                <span className="text-slate-500">(основной идентификатор — изменить нельзя)</span>
                            )}
                        </label>
                        <input
                            type="email"
                            value={email}
                            disabled={authMethod === 'email'}
                            onChange={(e) => setEmail(e.target.value)}
                            className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-800 text-sm outline-none ${
                                authMethod === 'email'
                                    ? 'bg-slate-950/50 text-slate-400 cursor-not-allowed'
                                    : 'bg-slate-950 text-white focus:border-blue-500'
                            }`}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-slate-400 mb-1">
                            Телефон (+380){' '}
                            {authMethod === 'phone' && (
                                <span className="text-slate-500">(основной идентификатор — изменить нельзя)</span>
                            )}
                        </label>
                        <input
                            type="tel"
                            value={phone}
                            disabled={authMethod === 'phone'}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+380 67 123 45 67"
                            className={`w-full px-3.5 py-2.5 rounded-xl border border-slate-800 text-sm outline-none ${
                                authMethod === 'phone'
                                    ? 'bg-slate-950/50 text-slate-400 cursor-not-allowed'
                                    : 'bg-slate-950 text-white focus:border-blue-500'
                            }`}
                        />
                    </div>
                    <div className="sm:col-span-2 flex justify-end">
                        <button
                            type="submit"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
                        >
                            <Save size={15} /> Сохранить изменения
                        </button>
                    </div>
                </form>
            </section>

            {/* Управление автомобилями */}
            <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                        <Car size={18} className="text-blue-400" /> Мои автомобили ({user.cars.length})
                    </h2>
                    <button
                        type="button"
                        onClick={() => setIsAddingCar((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition"
                    >
                        <Plus size={14} /> {isAddingCar ? 'Отмена' : 'Добавить авто'}
                    </button>
                </div>

                {isAddingCar && (
                    <form
                        onSubmit={handleAddCar}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-950 border border-slate-800"
                    >
                        <input
                            type="text"
                            required
                            value={brand}
                            onChange={(e) => setBrand(e.target.value)}
                            placeholder="Марка (например, BMW)"
                            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        />
                        <input
                            type="text"
                            required
                            value={model}
                            onChange={(e) => setModel(e.target.value)}
                            placeholder="Модель (например, X5)"
                            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        />
                        <input
                            type="text"
                            value={licensePlate}
                            onChange={(e) => setLicensePlate(e.target.value)}
                            placeholder="Гос. номер"
                            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        />
                        <div className="flex gap-2">
                            <input
                                type="number"
                                value={year}
                                onChange={(e) => setYear(e.target.value)}
                                placeholder="Год"
                                className="w-24 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                            />
                            <select
                                value={drivetrain}
                                onChange={(e) => setDrivetrain(e.target.value as DrivetrainType)}
                                className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                            >
                                <option value="ICE">ДВС</option>
                                <option value="EV">Электро (EV)</option>
                            </select>
                        </div>
                        <div className="sm:col-span-2 flex justify-end">
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition"
                            >
                                Сохранить авто
                            </button>
                        </div>
                    </form>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {user.cars.map((car) => (
                        <div
                            key={car.id}
                            className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 flex items-center justify-between"
                        >
                            <div>
                                <p className="text-sm font-bold text-white">
                                    {car.brand} {car.model}
                                </p>
                                <p className="text-xs text-slate-400 mt-0.5">
                                    {car.licensePlate} • {car.manufactureYear} • {car.engineSpecs.drivetrain}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => dispatch(removeCar(car.id))}
                                className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                                title="Удалить автомобиль"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                </div>
            </section>

            {/* Настройки уведомлений */}
            <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <Bell size={18} className="text-blue-400" /> Настройки уведомлений
                </h2>

                <div className="space-y-2.5 text-sm">
                    <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
                        <span className="text-slate-300 text-xs font-medium">Напоминания о плановом ТО</span>
                        <input
                            type="checkbox"
                            checked={notifications.serviceReminders}
                            onChange={(e) =>
                                dispatch(updateProfile({ notifications: { serviceReminders: e.target.checked } }))
                            }
                            className="w-4 h-4 accent-blue-600"
                        />
                    </label>
                    <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
                        <span className="text-slate-300 text-xs font-medium">Статус ремонта в реальном времени</span>
                        <input
                            type="checkbox"
                            checked={notifications.repairStatusUpdates}
                            onChange={(e) =>
                                dispatch(updateProfile({ notifications: { repairStatusUpdates: e.target.checked } }))
                            }
                            className="w-4 h-4 accent-blue-600"
                        />
                    </label>
                    <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/60 border border-slate-800 cursor-pointer">
                        <span className="text-slate-300 text-xs font-medium">Акции и спецпредложения каталога</span>
                        <input
                            type="checkbox"
                            checked={notifications.promotions}
                            onChange={(e) =>
                                dispatch(updateProfile({ notifications: { promotions: e.target.checked } }))
                            }
                            className="w-4 h-4 accent-blue-600"
                        />
                    </label>
                </div>
            </section>
        </main>
    );
};
