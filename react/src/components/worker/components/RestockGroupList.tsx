import React, { useMemo } from 'react';
import { Layers, Minus, Plus, Trash2 } from 'lucide-react';
import { RestockDraftItem } from '../../../store/workerSlice';

interface RestockGroupListProps {
    items: RestockDraftItem[];
    onUpdateQty: (id: string, delta: number) => void;
    onRemove: (id: string) => void;
}

/**
 * Группирует добавленные со склада детали по категориям перед отправкой админу.
 */
export const RestockGroupList: React.FC<RestockGroupListProps> = React.memo(
    ({ items, onUpdateQty, onRemove }) => {
        const grouped = useMemo(() => {
            const map: Record<string, RestockDraftItem[]> = {};
            for (const item of items) {
                const key = item.categoryLabel || 'Прочее';
                if (!map[key]) map[key] = [];
                map[key].push(item);
            }
            return Object.entries(map);
        }, [items]);

        return (
            <div className="space-y-4">
                {grouped.map(([category, groupItems]) => {
                    const groupTotal = groupItems.reduce(
                        (sum, i) => sum + i.price * i.quantity,
                        0
                    );
                    const groupCount = groupItems.reduce((sum, i) => sum + i.quantity, 0);

                    return (
                        <div
                            key={category}
                            className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden"
                        >
                            <div className="px-4 py-3 bg-slate-950/60 border-b border-slate-800 flex items-center justify-between">
                                <span className="text-xs font-bold text-white flex items-center gap-2">
                                    <Layers size={14} className="text-amber-400" /> {category}
                                </span>
                                <span className="text-[11px] text-slate-400">
                                    {groupCount} шт. •{' '}
                                    <span className="text-slate-200 font-semibold">
                                        {groupTotal} MDL
                                    </span>
                                </span>
                            </div>

                            <div className="divide-y divide-slate-800/70">
                                {groupItems.map((item) => (
                                    <div
                                        key={item.id}
                                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-mono text-slate-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                                                    {item.article}
                                                </span>
                                                <span className="text-xs text-slate-400">
                                                    {item.price} MDL / шт.
                                                </span>
                                            </div>
                                            <p className="text-sm font-bold text-white mt-1">
                                                {item.name}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                                            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1">
                                                <button
                                                    type="button"
                                                    onClick={() => onUpdateQty(item.id, -1)}
                                                    className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition"
                                                >
                                                    <Minus size={13} />
                                                </button>
                                                <span className="text-xs font-bold text-white w-6 text-center">
                                                    {item.quantity}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => onUpdateQty(item.id, 1)}
                                                    className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition"
                                                >
                                                    <Plus size={13} />
                                                </button>
                                            </div>

                                            <span className="text-sm font-extrabold text-white min-w-[75px] text-right">
                                                {item.price * item.quantity} MDL
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => onRemove(item.id)}
                                                className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                                                title="Удалить позицию"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    }
);

RestockGroupList.displayName = 'RestockGroupList';
