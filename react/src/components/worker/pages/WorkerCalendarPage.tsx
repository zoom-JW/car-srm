import React, { useCallback, useMemo, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { selectWorkerDate, updateWorkerTaskStatus } from '../../../store/workerSlice';
import { WorkerTaskStatus } from '../../../data/mockWorkerData';
import { WorkerCalendarGrid } from '../components/WorkerCalendarGrid';
import { WorkerDayTasks } from '../components/WorkerDayTasks';

export const WorkerCalendarPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { selectedDate, tasks } = useAppSelector((state) => state.worker);
    const daySectionRef = useRef<HTMLDivElement>(null);

    const dayTasks = useMemo(
        () => tasks.filter((t) => t.date === selectedDate),
        [tasks, selectedDate]
    );

    const handleSelectDate = useCallback(
        (date: string) => {
            dispatch(selectWorkerDate(date));
            daySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        },
        [dispatch]
    );

    const handleUpdateStatus = useCallback(
        (taskId: string, status: WorkerTaskStatus) => {
            dispatch(updateWorkerTaskStatus({ taskId, status }));
        },
        [dispatch]
    );

    return (
        <main className="max-w-5xl mx-auto px-4 mt-6 space-y-6">
            <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                    Календарь работ СТО
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                    Выберите активный день, чтобы перейти к списку заказ-нарядов и управлять их статусом
                </p>
            </div>

            <WorkerCalendarGrid
                selectedDate={selectedDate}
                tasks={tasks}
                onSelectDate={handleSelectDate}
            />

            <div ref={daySectionRef}>
                <WorkerDayTasks
                    selectedDate={selectedDate}
                    tasks={dayTasks}
                    onUpdateStatus={handleUpdateStatus}
                />
            </div>
        </main>
    );
};
