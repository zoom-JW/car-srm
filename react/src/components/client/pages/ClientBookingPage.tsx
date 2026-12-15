import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    Calendar,
    Car,
    CheckCircle2,
    Clock,
    Wrench,
    ArrowRight,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { submitServiceBookingAsync } from '../../../store/clientHistorySlice';

const SERVICE_OPTIONS = [
    'Плановое ТО',
    'Компьютерная диагностика',
    'Замена масла и технических жидкостей',
    'Шиномонтаж и балансировка',
    'Детейлинг и защита кузова',
    'Другое (указать в комментарии)',
];

const TIME_SLOTS = ['09:00', '11:00', '13:00', '15:00', '17:00'];

export const ClientBookingPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { user, selectedCarId } = useAppSelector((state) => state.auth);
    const { bookings, bookingLoading } = useAppSelector((state) => state.history);
    const cars = user?.cars ?? [];

    const [carId, setCarId] = useState<string>(selectedCarId || cars[0]?.id || '');
    const [serviceType, setServiceType] = useState<string>(SERVICE_OPTIONS[0]);
    const [date, setDate] = useState<string>(new Date().toISOString().slice(0, 10));
    const [timeSlot, setTimeSlot] = useState<string>(TIME_SLOTS[0]);
    const [comment, setComment] = useState<string>('');
    const [submittedId, setSubmittedId] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const chosenCar = cars.find((c) => c.id === carId);
        if (!chosenCar) return;

        const id = `bk-${Date.now().toString().slice(-4)}`;
        await dispatch(
            submitServiceBookingAsync({
                id,
                carId: chosenCar.id,
                carName: `${chosenCar.brand} ${chosenCar.model}`,
                serviceType,
                date,
                timeSlot,
                comment: comment.trim(),
                status: 'CONFIRMED',
                createdAt: new Date().toISOString(),
            })
        );

        setSubmittedId(id);
        setComment('');
    };

    return (
        <main className="max-w-4xl mx-auto px-4 mt-6 space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                    Запись на обслуживание
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                    Выберите автомобиль, услугу и удобное время визита на СТО
                </p>
            </div>

            {cars.length === 0 ? (
                <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-8 text-center space-y-3">
                    <p className="text-sm text-slate-300">
                        Чтобы записаться на СТО, сначала добавьте автомобиль в профиль.
                    </p>
                    <Link
                        to="/client-ob/profile"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
                    >
                        Перейти в профиль <ArrowRight size={14} />
                    </Link>
                </div>
            ) : submittedId ? (
                <div className="bg-slate-900/80 border border-emerald-500/30 rounded-3xl p-8 text-center space-y-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
                        <CheckCircle2 size={28} />
                    </div>
                    <h2 className="text-xl font-bold text-white">Запись подтверждена!</h2>
                    <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Заявка <span className="text-slate-200 font-mono">#{submittedId}</span> на{' '}
                        <span className="text-slate-200">{date}</span> в{' '}
                        <span className="text-slate-200">{timeSlot}</span> успешно создана и добавлена в историю.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Link
                            to="/client-ob/history"
                            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
                        >
                            Открыть историю
                        </Link>
                        <button
                            type="button"
                            onClick={() => setSubmittedId(null)}
                            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition"
                        >
                            Создать ещё запись
                        </button>
                    </div>
                </div>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-5"
                >
                    {/* Автомобиль */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                            <Car size={15} className="text-blue-400" /> Автомобиль
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {cars.map((car) => {
                                const active = car.id === carId;
                                return (
                                    <button
                                        key={car.id}
                                        type="button"
                                        onClick={() => setCarId(car.id)}
                                        className={`p-3.5 rounded-xl border text-left transition ${
                                            active
                                                ? 'border-blue-500 bg-blue-500/10 text-white'
                                                : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                                        }`}
                                    >
                                        <p className="text-xs font-bold">
                                            {car.brand} {car.model}
                                        </p>
                                        <p className="text-[11px] text-slate-400 mt-0.5">
                                            {car.licensePlate} • {car.manufactureYear}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Услуга */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                            <Wrench size={15} className="text-blue-400" /> Тип услуги
                        </label>
                        <select
                            value={serviceType}
                            onChange={(e) => setServiceType(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        >
                            {SERVICE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Дата и время */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                                <Calendar size={15} className="text-blue-400" /> Дата визита
                            </label>
                            <input
                                type="date"
                                required
                                min={new Date().toISOString().slice(0, 10)}
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-2 flex items-center gap-1.5">
                                <Clock size={15} className="text-blue-400" /> Время
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {TIME_SLOTS.map((slot) => (
                                    <button
                                        key={slot}
                                        type="button"
                                        onClick={() => setTimeSlot(slot)}
                                        className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
                                            timeSlot === slot
                                                ? 'border-blue-500 bg-blue-600 text-white'
                                                : 'border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                                        }`}
                                    >
                                        {slot}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Комментарий */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-2">
                            Комментарий или симптомы <span className="text-slate-500">(необязательно)</span>
                        </label>
                        <textarea
                            rows={3}
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            placeholder="Например: лёгкий скрип при торможении, проверить уровень жидкостей..."
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 resize-none"
                        />
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={bookingLoading}
                            className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold transition shadow-lg shadow-emerald-600/20"
                        >
                            {bookingLoading ? 'Отправка...' : 'Подтвердить запись'}
                        </button>
                    </div>
                </form>
            )}

            {/* Активные записи текущей сессии */}
            {bookings.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Ваши активные заявки ({bookings.length})
                    </h2>
                    <div className="space-y-2.5">
                        {bookings.map((b) => (
                            <div
                                key={b.id}
                                className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                                <div>
                                    <p className="text-sm font-bold text-white">{b.serviceType}</p>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        {b.carName} • {b.date} в {b.timeSlot}
                                    </p>
                                </div>
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 self-start sm:self-center">
                                    Запланировано
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
};
