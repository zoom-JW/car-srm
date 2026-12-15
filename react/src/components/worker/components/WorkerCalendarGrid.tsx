import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react';
import { WorkerTask } from '../../../data/mockWorkerData';

interface WorkerCalendarGridProps {
    selectedDate: string;
    tasks: WorkerTask[];
    onSelectDate: (date: string) => void;
}

const WEEK_DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

const toIsoDate = (year: number, month: number, day: number): string => {
    const m = String(month + 1).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
};

export const WorkerCalendarGrid: React.FC<WorkerCalendarGridProps> = React.memo(
    ({ selectedDate, tasks, onSelectDate }) => {
        const now = new Date();
        const todayIso = toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());

        const [viewYear, setViewYear] = useState(now.getFullYear());
        const [viewMonth, setViewMonth] = useState(now.getMonth());

        const tasksByDate = useMemo(() => {
            const map: Record<string, number> = {};
            for (const t of tasks) {
                map[t.date] = (map[t.date] || 0) + 1;
            }
            return map;
        }, [tasks]);

        const calendarDays = useMemo(() => {
            const firstDay = new Date(viewYear, viewMonth, 1);
            // Преобразуем воскресенье (0) -> 6, понедельник (1) -> 0
            const startOffset = (firstDay.getDay() + 6) % 7;
            const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

            const cells: Array<{ day: number | null; iso: string | null }> = [];
            for (let i = 0; i < startOffset; i++) {
                cells.push({ day: null, iso: null });
            }
            for (let d = 1; d <= daysInMonth; d++) {
                cells.push({ day: d, iso: toIsoDate(viewYear, viewMonth, d) });
            }
            return cells;
        }, [viewYear, viewMonth]);

        const monthTitle = new Date(viewYear, viewMonth, 1).toLocaleDateString('ru-RU', {
            month: 'long',
            year: 'numeric',
        });

        const handlePrevMonth = () => {
            if (viewMonth === 0) {
                setViewYear((y) => y - 1);
                setViewMonth(11);
            } else {
                setViewMonth((m) => m - 1);
            }
        };

        const handleNextMonth = () => {
            if (viewMonth === 11) {
                setViewYear((y) => y + 1);
                setViewMonth(0);
            } else {
                setViewMonth((m) => m + 1);
            }
        };

        return (
            <section className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-blue-600/15 text-blue-400">
                            <CalendarDays size={18} />
                        </div>
                        <h2 className="text-sm sm:text-base font-bold text-white capitalize">
                            {monthTitle}
                        </h2>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={handlePrevMonth}
                            className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition"
                            aria-label="Предыдущий месяц"
                        >
                            <ChevronLeft size={16} />
                        </button>
                        <button
                            type="button"
                            onClick={handleNextMonth}
                            className="p-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition"
                            aria-label="Следующий месяц"
                        >
                            <ChevronRight size={16} />
                        </button>
                    </div>
                </div>

                {/* Легенда */}
                <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-700/60" /> Прошедшие (неактивны)
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Есть записи
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Выбранный день
                    </span>
                </div>

                {/* Дни недели */}
                <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-500">
                    {WEEK_DAYS.map((wd) => (
                        <div key={wd} className="py-1">
                            {wd}
                        </div>
                    ))}
                </div>

                {/* Сетка чисел */}
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                    {calendarDays.map((cell, idx) => {
                        if (!cell.day || !cell.iso) {
                            return <div key={`empty-${idx}`} className="h-12 sm:h-14" />;
                        }

                        const isPast = cell.iso < todayIso;
                        const isToday = cell.iso === todayIso;
                        const isSelected = cell.iso === selectedDate;
                        const count = tasksByDate[cell.iso] || 0;

                        return (
                            <button
                                key={cell.iso}
                                type="button"
                                disabled={isPast}
                                onClick={() => onSelectDate(cell.iso!)}
                                className={`h-12 sm:h-14 rounded-2xl border flex flex-col items-center justify-center relative transition ${
                                    isPast
                                        ? 'bg-slate-950/30 border-slate-900 text-slate-600 opacity-40 cursor-not-allowed'
                                        : isSelected
                                          ? 'bg-blue-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/15'
                                          : isToday
                                            ? 'bg-slate-800/80 border-emerald-500/50 text-white hover:border-blue-400'
                                            : 'bg-slate-950/70 border-slate-800 text-slate-200 hover:border-slate-600 hover:bg-slate-900'
                                }`}
                            >
                                <span className="text-xs sm:text-sm font-bold">{cell.day}</span>
                                {!isPast && count > 0 && (
                                    <span className="mt-0.5 px-1.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-bold">
                                        {count}
                                    </span>
                                )}
                                {isToday && (
                                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                )}
                            </button>
                        );
                    })}
                </div>
            </section>
        );
    }
);

WorkerCalendarGrid.displayName = 'WorkerCalendarGrid';
