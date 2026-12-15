import {
    Car,
    Plus,
    ShieldCheck,
    X,
} from 'lucide-react';
import React, { useState } from 'react';

import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { addCar, selectCar } from '../../../store/authSlice';
import { DrivetrainType } from '../../../data/mockData';

export const ClientsCar: React.FC = () => {
    const dispatch = useAppDispatch();
    const { user, selectedCarId } = useAppSelector((state) => state.auth);
    const cars = user?.cars ?? [];
    const currentCar = cars.find((c) => c.id === selectedCarId) ?? cars[0];

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [brand, setBrand] = useState('');
    const [model, setModel] = useState('');
    const [licensePlate, setLicensePlate] = useState('');
    const [vinNumber, setVinNumber] = useState('');
    const [year, setYear] = useState(String(new Date().getFullYear()));
    const [drivetrain, setDrivetrain] = useState<DrivetrainType>('ICE');

    const handleAddCar = (e: React.FormEvent) => {
        e.preventDefault();
        if (!brand.trim() || !model.trim()) return;

        const newId = `car-${Date.now()}`;
        dispatch(
            addCar({
                id: newId,
                brand: brand.trim(),
                model: model.trim(),
                manufactureYear: Number(year) || new Date().getFullYear(),
                licensePlate: licensePlate.trim() || 'Без номера',
                vinNumber: vinNumber.trim() || 'Уточняется',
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
        dispatch(selectCar(newId));

        setBrand('');
        setModel('');
        setLicensePlate('');
        setVinNumber('');
        setIsAddModalOpen(false);
    };

    return (
        <section className="space-y-3">
            <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Мой автопарк</h2>
                <span className="text-xs text-slate-500">
                    {cars.length} {cars.length === 1 ? 'автомобиль' : cars.length >= 2 && cars.length <= 4 ? 'автомобиля' : 'автомобилей'}
                </span>
            </div>

            <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-none">
                {cars.map((car) => {
                    const isSelected = currentCar?.id === car.id;
                    return (
                        <button
                            key={car.id}
                            onClick={() => dispatch(selectCar(car.id))}
                            className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-all shrink-0 ${isSelected
                                ? 'bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-blue-500/50 text-white shadow-lg shadow-blue-500/10'
                                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                                }`}
                        >
                            <div className={`p-2 rounded-xl ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
                                <Car size={18} />
                            </div>
                            <div className="text-left">
                                <p className="text-xs font-bold">{`${car.brand} ${car.model}`}</p>
                                <p className="text-[10px] text-slate-400">{car.licensePlate}</p>
                            </div>
                        </button>
                    );
                })}

                {/* Кнопка Добавить авто */}
                <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-3 rounded-2xl border border-dashed border-slate-700 bg-slate-900/30 text-slate-400 hover:border-slate-500 hover:text-white transition shrink-0 text-xs font-semibold"
                >
                    <Plus size={16} /> Добавить авто
                </button>
            </div>

            {/* Главная карточка выбранного авто */}
            {currentCar ? (
                <div className="bg-gradient-to-br from-slate-900 to-[#131C31] border border-slate-800 rounded-3xl p-6 relative overflow-hidden shadow-xl">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                {user?.activeRepairId ? (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" /> На обслуживании
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                        <ShieldCheck size={12} /> В норме
                                    </span>
                                )}
                                <span className="text-xs text-slate-400 font-mono">VIN: {currentCar.vinNumber}</span>
                            </div>
                            <h1 className="text-2xl font-extrabold text-white tracking-tight">
                                {`${currentCar.brand} ${currentCar.model}`}
                            </h1>
                            <p className="text-sm font-mono text-slate-400 mt-0.5">
                                Гос. номер: <span className="text-slate-200">{currentCar.licensePlate}</span>
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-3xl p-6 text-center text-sm text-slate-400">
                    У вас пока нет добавленных автомобилей. Нажмите «Добавить авто», чтобы привязать машину к профилю.
                </div>
            )}

            {/* Модалка добавления авто */}
            {isAddModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md bg-[#0F172A] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <h3 className="text-base font-bold text-white flex items-center gap-2">
                                <Car size={18} className="text-blue-400" /> Добавить автомобиль
                            </h3>
                            <button
                                type="button"
                                onClick={() => setIsAddModalOpen(false)}
                                className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white transition"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <form onSubmit={handleAddCar} className="space-y-3">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Марка *</label>
                                    <input
                                        type="text"
                                        required
                                        value={brand}
                                        onChange={(e) => setBrand(e.target.value)}
                                        placeholder="Tesla"
                                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Модель *</label>
                                    <input
                                        type="text"
                                        required
                                        value={model}
                                        onChange={(e) => setModel(e.target.value)}
                                        placeholder="Model 3"
                                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Гос. номер</label>
                                    <input
                                        type="text"
                                        value={licensePlate}
                                        onChange={(e) => setLicensePlate(e.target.value)}
                                        placeholder="C AB 123"
                                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs text-slate-400 mb-1">Год выпуска</label>
                                    <input
                                        type="number"
                                        min="1970"
                                        max="2030"
                                        value={year}
                                        onChange={(e) => setYear(e.target.value)}
                                        className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs text-slate-400 mb-1">VIN-номер</label>
                                <input
                                    type="text"
                                    value={vinNumber}
                                    onChange={(e) => setVinNumber(e.target.value)}
                                    placeholder="5YJYGDEF8PF123456"
                                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white font-mono outline-none focus:border-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-xs text-slate-400 mb-1">Тип двигателя</label>
                                <select
                                    value={drivetrain}
                                    onChange={(e) => setDrivetrain(e.target.value as DrivetrainType)}
                                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                                >
                                    <option value="ICE">ДВС (Бензин / Дизель)</option>
                                    <option value="EV">Электромобиль (EV)</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 transition"
                                >
                                    Отмена
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition"
                                >
                                    Сохранить авто
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </section>
    );
};
