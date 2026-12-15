import React from 'react';
import { FileText, ShoppingBag, Wrench } from 'lucide-react';
import { HistoryRecord, HistoryStatus } from '../../../store/clientHistorySlice';

const STATUS_BADGES: Record<HistoryStatus, { label: string; className: string }> = {
    COMPLETED: {
        label: 'Выполнено',
        className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    },
    PAID: {
        label: 'Оплачено',
        className: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    },
    IN_PROGRESS: {
        label: 'В работе',
        className: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    },
    SCHEDULED: {
        label: 'Запланировано',
        className: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    },
};

interface HistoryRecordCardProps {
    record: HistoryRecord;
    onSelect: (record: HistoryRecord) => void;
}

/**
 * Мемоизированная карточка истории: исключает лишние ререндеры списка
 * при открытии/закрытии модалки деталей.
 */
export const HistoryRecordCard: React.FC<HistoryRecordCardProps> = React.memo(
    ({ record, onSelect }) => {
        const badge = STATUS_BADGES[record.status];

        return (
            <div
                onClick={() => onSelect(record)}
                className="bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition"
            >
                <div className="flex items-start gap-3.5">
                    <div
                        className={`p-2.5 rounded-xl shrink-0 ${
                            record.type === 'SERVICE'
                                ? 'bg-blue-500/10 text-blue-400'
                                : 'bg-emerald-500/10 text-emerald-400'
                        }`}
                    >
                        {record.type === 'SERVICE' ? (
                            <Wrench size={18} />
                        ) : (
                            <ShoppingBag size={18} />
                        )}
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="text-[11px] font-mono text-slate-500">
                                #{record.id}
                            </span>
                            <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${badge.className}`}
                            >
                                {badge.label}
                            </span>
                        </div>
                        <h3 className="text-sm font-bold text-white">{record.title}</h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                            {record.date}
                            {record.carName ? ` • ${record.carName}` : ''}
                        </p>
                    </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                    <span className="text-base font-extrabold text-white">
                        {record.totalAmount > 0 ? `${record.totalAmount} MDL` : 'По расчёту'}
                    </span>
                    <span className="text-[11px] text-blue-400 font-semibold flex items-center gap-1">
                        <FileText size={12} /> Детали
                    </span>
                </div>
            </div>
        );
    }
);

HistoryRecordCard.displayName = 'HistoryRecordCard';
