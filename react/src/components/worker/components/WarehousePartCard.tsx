import React from 'react';
import { AlertTriangle, Minus, Plus } from 'lucide-react';
import { WorkerWarehousePart } from '../../../data/mockWorkerData';

interface WarehousePartCardProps {
    part: WorkerWarehousePart;
    restockQty: number;
    onAddToRestock: (part: WorkerWarehousePart) => void;
    onUpdateRestockQty: (id: string, delta: number) => void;
}

/**
 * Мемоизированная карточка детали склада: не перерендеривается при изменении
 * других карточек или фильтров, если её собственные пропсы не изменились.
 */
export const WarehousePartCard: React.FC<WarehousePartCardProps> = React.memo(
    ({ part, restockQty, onAddToRestock, onUpdateRestockQty }) => {
        const isLowStock = part.stockQty <= part.minStock;
        const isOutOfStock = part.stockQty === 0;

        return (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-700 transition">
                <div>
                    <div className="relative h-36 bg-slate-950">
                        <img
                            src={part.image}
                            alt={part.name}
                            className="w-full h-full object-cover opacity-85"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-950/85 backdrop-blur-sm text-[10px] font-semibold text-slate-200 border border-slate-800">
                            {part.categoryLabel}
                        </span>
                        <span
                            className={`absolute top-2.5 right-2.5 px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 border ${
                                isOutOfStock
                                    ? 'bg-red-500/20 text-red-300 border-red-500/40'
                                    : isLowStock
                                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            }`}
                        >
                            {isLowStock && <AlertTriangle size={11} />}
                            {isOutOfStock ? 'Нет (0 шт.)' : `Остаток: ${part.stockQty} шт.`}
                        </span>
                    </div>

                    <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                                арт. {part.article}
                            </span>
                            <span className="text-[10px] font-semibold text-blue-400">
                                {part.carBrand}
                            </span>
                        </div>
                        <h3 className="text-sm font-bold text-white leading-snug pt-0.5">
                            {part.name}
                        </h3>
                        <p className="text-[11px] text-slate-400">{part.specs}</p>
                        <p className="text-[11px] text-slate-300 pt-1">
                            Модели:{' '}
                            <span className="text-slate-400">
                                {part.compatibleModels.join(', ')}
                            </span>
                        </p>
                    </div>
                </div>

                <div className="p-4 pt-0 flex items-center justify-between gap-2">
                    <span className="text-base font-extrabold text-white">
                        {part.price} MDL
                    </span>

                    {restockQty > 0 ? (
                        <div className="flex items-center gap-2 bg-slate-950 border border-amber-500/40 rounded-xl p-1">
                            <button
                                type="button"
                                onClick={() => onUpdateRestockQty(part.id, -1)}
                                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="text-xs font-bold text-amber-400 px-1.5">
                                {restockQty}
                            </span>
                            <button
                                type="button"
                                onClick={() => onUpdateRestockQty(part.id, 1)}
                                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => onAddToRestock(part)}
                            className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 text-xs font-bold transition"
                        >
                            + В дозакупку
                        </button>
                    )}
                </div>
            </div>
        );
    }
);

WarehousePartCard.displayName = 'WarehousePartCard';
