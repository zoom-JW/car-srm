import React, { useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Car, ClipboardPlus, Package, Search } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
    addToRestock,
    setWarehouseBrand,
    setWarehouseCategory,
    setWarehouseModel,
    setWarehouseSearch,
    updateRestockQty,
} from '../../../store/workerSlice';
import {
    CAR_BRANDS_AND_MODELS,
    WarehousePartCategory,
    WorkerWarehousePart,
} from '../../../data/mockWorkerData';
import { WarehousePartCard } from '../components/WarehousePartCard';

const CATEGORY_TABS: Array<{ id: 'ALL' | WarehousePartCategory; label: string }> = [
    { id: 'ALL', label: 'Все детали' },
    { id: 'BRAKES', label: 'Колодки' },
    { id: 'FILTERS', label: 'Фильтры' },
    { id: 'OIL', label: 'Масла' },
    { id: 'CONSUMABLES', label: 'Расходники ТО' },
];

export const WorkerWarehousePage: React.FC = () => {
    const dispatch = useAppDispatch();
    const {
        warehouseParts,
        selectedBrand,
        selectedModel,
        selectedCategory,
        warehouseSearch,
        restockDraft,
    } = useAppSelector((state) => state.worker);

    // Доступные модели для выбранной марки (под будущий запрос в БД)
    const availableModels = useMemo(() => {
        if (selectedBrand === 'ALL') {
            return CAR_BRANDS_AND_MODELS.flatMap((b) => b.models);
        }
        return CAR_BRANDS_AND_MODELS.find((b) => b.brand === selectedBrand)?.models ?? [];
    }, [selectedBrand]);

    const filteredParts = useMemo(() => {
        const q = warehouseSearch.trim().toLowerCase();
        return warehouseParts.filter((part) => {
            const matchesCategory =
                selectedCategory === 'ALL' || part.category === selectedCategory;
            const matchesBrand =
                selectedBrand === 'ALL' ||
                part.carBrand === 'ALL' ||
                part.carBrand === selectedBrand;
            const matchesModel =
                selectedModel === 'ALL' ||
                part.compatibleModels.includes('ALL') ||
                part.compatibleModels.includes(selectedModel);
            const matchesSearch =
                !q ||
                part.name.toLowerCase().includes(q) ||
                part.article.toLowerCase().includes(q) ||
                part.specs.toLowerCase().includes(q);

            return matchesCategory && matchesBrand && matchesModel && matchesSearch;
        });
    }, [warehouseParts, selectedCategory, selectedBrand, selectedModel, warehouseSearch]);

    const restockTotalCount = useMemo(
        () => restockDraft.reduce((sum, item) => sum + item.quantity, 0),
        [restockDraft]
    );

    const handleAddToRestock = useCallback(
        (part: WorkerWarehousePart) => {
            dispatch(addToRestock(part));
        },
        [dispatch]
    );

    const handleUpdateRestockQty = useCallback(
        (id: string, delta: number) => {
            dispatch(updateRestockQty({ id, delta }));
        },
        [dispatch]
    );

    return (
        <main className="max-w-5xl mx-auto px-4 mt-6 space-y-6">
            {/* Шапка */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                        <Package size={22} className="text-blue-400" /> Склад технических деталей
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                        Колодки, фильтры, масла и расходники с подбором по марке и модели авто
                    </p>
                </div>

                <Link
                    to="/worker-ob/restock"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-extrabold transition shadow-lg shadow-amber-500/20 shrink-0"
                >
                    <ClipboardPlus size={16} />
                    <span>К дозакупке</span>
                    {restockTotalCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-slate-950 text-amber-400 text-[11px] font-extrabold">
                            {restockTotalCount}
                        </span>
                    )}
                </Link>
            </div>

            {/* Поиск и зависимый фильтр Марка -> Модель */}
            <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="relative">
                        <Search
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                        />
                        <input
                            type="text"
                            value={warehouseSearch}
                            onChange={(e) => dispatch(setWarehouseSearch(e.target.value))}
                            placeholder="Поиск по названию или артикулу..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div className="flex items-center gap-2">
                        <Car size={16} className="text-slate-400 shrink-0" />
                        <select
                            value={selectedBrand}
                            onChange={(e) => dispatch(setWarehouseBrand(e.target.value))}
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        >
                            <option value="ALL">Все марки авто</option>
                            {CAR_BRANDS_AND_MODELS.map((b) => (
                                <option key={b.brand} value={b.brand}>
                                    {b.brand}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <select
                            value={selectedModel}
                            onChange={(e) => dispatch(setWarehouseModel(e.target.value))}
                            className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        >
                            <option value="ALL">
                                {selectedBrand === 'ALL'
                                    ? 'Все модели авто'
                                    : `Все модели ${selectedBrand}`}
                            </option>
                            {availableModels.map((model) => (
                                <option key={model} value={model}>
                                    {model}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Категории деталей */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {CATEGORY_TABS.map((tab) => {
                        const active = selectedCategory === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => dispatch(setWarehouseCategory(tab.id))}
                                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
                                    active
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                                        : 'bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Сетка деталей */}
            {filteredParts.length === 0 ? (
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
                    По выбранным фильтрам деталей на складе не найдено.
                </div>
            ) : (
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredParts.map((part) => {
                        const draftItem = restockDraft.find((i) => i.id === part.id);
                        return (
                            <WarehousePartCard
                                key={part.id}
                                part={part}
                                restockQty={draftItem?.quantity ?? 0}
                                onAddToRestock={handleAddToRestock}
                                onUpdateRestockQty={handleUpdateRestockQty}
                            />
                        );
                    })}
                </section>
            )}
        </main>
    );
};
