import React from 'react';
import { Car, CheckCircle2, Clock, Play, RotateCcw, Wrench } from 'lucide-react';
import { WorkerTask, WorkerTaskStatus } from '../../../data/mockWorkerData';

interface WorkerDayTasksProps {
    selectedDate: string;
    tasks: WorkerTask[];
    onUpdateStatus: (taskId: string, status: WorkerTaskStatus) => void;
}

const STATUS_META: Record<WorkerTaskStatus, { label: string; badgeClass: string }> = {
    WAITING: {
        label: 'Ожидает',
        badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
    },
    IN_PROGRESS: {
        label: 'В работе',
        badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/25',
    },
    DONE: {
        label: 'Готово',
        badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
    },
};

export const WorkerDayTasks: React.FC<WorkerDayTasksProps> = React.memo(
    ({ selectedDate, tasks, onUpdateStatus }) => {
        const formattedDate = new Date(`${selectedDate}T00:00:00`).toLocaleDateString('ru-RU', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        });

        return (
            <section className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                        <h2 className="text-lg font-extrabold text-white capitalize">
                            Работы на {formattedDate}
                        </h2>
                        <p className="text-xs text-slate-400">
                            Всего заказ-нарядов на выбранный день: {tasks.length}
                        </p>
                    </div>
                </div>

                {tasks.length === 0 ? (
                    <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-3xl p-8 text-center space-y-2">
                        <Wrench size={24} className="mx-auto text-slate-500" />
                        <p className="text-sm font-semibold text-slate-300">
                            На этот день пока нет запланированных работ
                        </p>
                        <p className="text-xs text-slate-500">
                            Выберите другой активный день в календаре, отмеченный зелёным индикатором.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {tasks.map((task) => {
                            const meta = STATUS_META[task.status];
                            return (
                                <div
                                    key={task.id}
                                    className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4 hover:border-slate-700 transition"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                        <div className="flex items-start gap-3">
                                            <div className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-center shrink-0">
                                                <Clock
                                                    size={14}
                                                    className="text-blue-400 mx-auto mb-0.5"
                                                />
                                                <span className="text-xs font-extrabold text-white">
                                                    {task.timeSlot}
                                                </span>
                                            </div>
                                            <div>
                                                <div className="flex flex-wrap items-center gap-2 mb-1">
                                                    <span className="text-[11px] font-mono text-slate-500">
                                                        #{task.id}
                                                    </span>
                                                    <span
                                                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}
                                                    >
                                                        {meta.label}
                                                    </span>
                                                </div>
                                                <h3 className="text-sm font-bold text-white">
                                                    {task.title}
                                                </h3>
                                                <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
                                                    <Car size={13} className="text-slate-500" />
                                                    <span>
                                                        {task.carBrand} {task.carModel} ({task.licensePlate}) • Клиент: {task.clientName}
                                                    </span>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Кнопки смены статуса */}
                                        <div className="flex items-center gap-2 shrink-0">
                                            {task.status === 'WAITING' && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateStatus(task.id, 'IN_PROGRESS')
                                                    }
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
                                                >
                                                    <Play size={13} /> Взять в работу
                                                </button>
                                            )}
                                            {task.status === 'IN_PROGRESS' && (
                                                <button
                                                    type="button"
                                                    onClick={() => onUpdateStatus(task.id, 'DONE')}
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
                                                >
                                                    <CheckCircle2 size={14} /> Завершить
                                                </button>
                                            )}
                                            {task.status === 'DONE' && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        onUpdateStatus(task.id, 'IN_PROGRESS')
                                                    }
                                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition"
                                                >
                                                    <RotateCcw size={13} /> Вернуть в работу
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    {/* Перечень работ */}
                                    <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                                            Что включено в заказ-наряд:
                                        </p>
                                        <ul className="space-y-1 text-xs text-slate-300">
                                            {task.services.map((srv, idx) => (
                                                <li key={idx} className="flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                                                    <span>{srv}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>
        );
    }
);

WorkerDayTasks.displayName = 'WorkerDayTasks';
