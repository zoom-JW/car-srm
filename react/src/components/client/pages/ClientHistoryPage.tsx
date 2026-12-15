import React, { useCallback, useMemo, useState } from 'react';
import {
    History,
    Download,
    Car,
    X,
} from 'lucide-react';
import { useAppSelector } from '../../../store/hooks';
import { HistoryRecord } from '../../../store/clientHistorySlice';
import { HistoryRecordCard } from '../components/HistoryRecordCard';

export const ClientHistoryPage: React.FC = () => {
    const records = useAppSelector((state) => state.history.records);
    const user = useAppSelector((state) => state.auth.user);
    const cars = useMemo(() => user?.cars ?? [], [user?.cars]);

    const [typeFilter, setTypeFilter] = useState<'ALL' | 'SERVICE' | 'PURCHASE'>('ALL');
    const [carFilter, setCarFilter] = useState<string>('ALL');
    const [selectedRecord, setSelectedRecord] = useState<HistoryRecord | null>(null);

    const filteredRecords = useMemo(() => {
        return records.filter((rec) => {
            const matchesType = typeFilter === 'ALL' || rec.type === typeFilter;
            const matchesCar = carFilter === 'ALL' || rec.carId === carFilter;
            return matchesType && matchesCar;
        });
    }, [records, typeFilter, carFilter]);

    const handleSelectRecord = useCallback((record: HistoryRecord) => {
        setSelectedRecord(record);
    }, []);

    const handleExportJson = () => {
        const payload = JSON.stringify(filteredRecords, null, 2);
        const blob = new Blob([payload], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `automaster-history-${new Date().toISOString().slice(0, 10)}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <main className="max-w-4xl mx-auto px-4 mt-6 space-y-6">
            {/* Шапка */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                        <History size={22} className="text-blue-400" /> История и счета
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                        Оболочка истории обслуживания, покупок в каталоге и выгрузки отчётов (данные из БД будут подключены позже)
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleExportJson}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition shrink-0"
                >
                    <Download size={15} /> Выгрузить историю (JSON)
                </button>
            </div>

            {/* Фильтры */}
            <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto">
                    {[
                        { id: 'ALL', label: 'Все записи' },
                        { id: 'SERVICE', label: 'Сервисные работы' },
                        { id: 'PURCHASE', label: 'Покупки в каталоге' },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setTypeFilter(tab.id as 'ALL' | 'SERVICE' | 'PURCHASE')}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
                                typeFilter === tab.id
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {cars.length > 0 && (
                    <div className="flex items-center gap-2">
                        <Car size={16} className="text-slate-400 shrink-0" />
                        <select
                            value={carFilter}
                            onChange={(e) => setCarFilter(e.target.value)}
                            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        >
                            <option value="ALL">Все автомобили</option>
                            {cars.map((car) => (
                                <option key={car.id} value={car.id}>
                                    {car.brand} {car.model}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </section>

            {/* Список записей */}
            {filteredRecords.length === 0 ? (
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
                    Записей по выбранным фильтрам пока нет.
                </div>
            ) : (
                <section className="space-y-3">
                    {filteredRecords.map((rec) => (
                        <HistoryRecordCard
                            key={rec.id}
                            record={rec}
                            onSelect={handleSelectRecord}
                        />
                    ))}
                </section>
            )}

            {/* Модалка деталей / чека */}
            {selectedRecord && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
                    <div className="w-full max-w-md bg-[#0F172A] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl">
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
                            <div>
                                <span className="text-[11px] font-mono text-slate-400">
                                    Заказ #{selectedRecord.id} • {selectedRecord.date}
                                </span>
                                <h2 className="text-base font-bold text-white mt-0.5">
                                    {selectedRecord.title}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedRecord(null)}
                                className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white transition"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="space-y-2 text-xs">
                            {selectedRecord.carName && (
                                <div className="flex justify-between text-slate-400">
                                    <span>Автомобиль:</span>
                                    <span className="text-slate-200 font-semibold">
                                        {selectedRecord.carName}
                                    </span>
                                </div>
                            )}
                            {selectedRecord.masterName && (
                                <div className="flex justify-between text-slate-400">
                                    <span>Мастер:</span>
                                    <span className="text-slate-200 font-semibold">
                                        {selectedRecord.masterName}
                                    </span>
                                </div>
                            )}
                            <div className="flex justify-between text-slate-400">
                                <span>Оплата:</span>
                                <span className="text-slate-200 font-semibold">
                                    {selectedRecord.paymentMethod === 'WALLET'
                                        ? 'Кошелёк клиента'
                                        : 'На СТО'}
                                </span>
                            </div>
                        </div>

                        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Состав
                            </p>
                            <ul className="space-y-1.5 text-xs text-slate-200">
                                {selectedRecord.items.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                        <span className="text-blue-400">•</span>
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                            <span className="text-xs text-slate-400">Итоговая сумма</span>
                            <span className="text-lg font-extrabold text-white">
                                {selectedRecord.totalAmount > 0
                                    ? `${selectedRecord.totalAmount} MDL`
                                    : 'Уточняется на СТО'}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
};
