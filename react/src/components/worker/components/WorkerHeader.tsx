import { useEffect, useRef, useState } from 'react';
import { Wrench, ChevronDown, Check, UserCheck, ArrowLeftRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { WorkerNavBar } from './WorkerNavBar';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { setActiveWorker } from '../../../store/workerSlice';
import { mockWorkersList } from '../../../data/mockWorkerData';

export const WorkerHeader = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const activeWorker = useAppSelector((state) => state.worker.activeWorker);

    const [isSwitcherOpen, setIsSwitcherOpen] = useState(false);
    const switcherRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
                setIsSwitcherOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <header className="sticky top-0 z-50 bg-[#0F172A]/85 backdrop-blur-md border-b border-slate-800">
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
                <Link to="/worker-ob" className="flex items-center gap-2.5">
                    <div className="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-500/20">
                        <Wrench size={20} />
                    </div>
                    <div className="flex flex-col">
                        <span className="text-base sm:text-lg font-bold tracking-tight text-white leading-none">
                            Auto<span className="text-blue-500">Master</span>
                        </span>
                        <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider mt-0.5">
                            Кабинет мастера
                        </span>
                    </div>
                </Link>

                <WorkerNavBar />

                {/* Выбор профиля / мастера в хедере (без отдельной страницы профиля) */}
                <div className="relative" ref={switcherRef}>
                    <button
                        type="button"
                        onClick={() => setIsSwitcherOpen((prev) => !prev)}
                        className="flex items-center gap-2 p-1.5 pl-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition"
                    >
                        <div className="text-right hidden sm:block">
                            <p className="text-xs font-bold text-white leading-tight">
                                {activeWorker.name}
                            </p>
                            <p className="text-[10px] text-slate-400">{activeWorker.bay}</p>
                        </div>
                        <img
                            src={activeWorker.avatar}
                            alt={activeWorker.name}
                            className="w-8 h-8 rounded-lg object-cover"
                        />
                        <ChevronDown
                            size={14}
                            className={`text-slate-400 transition-transform ${
                                isSwitcherOpen ? 'rotate-180' : ''
                            }`}
                        />
                    </button>

                    {isSwitcherOpen && (
                        <div className="absolute right-0 mt-2 w-72 bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50">
                            <div className="px-4 py-2.5 border-b border-slate-800">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                    <UserCheck size={13} className="text-blue-400" /> Сменить мастера
                                </p>
                            </div>

                            <div className="p-1.5 space-y-1">
                                {mockWorkersList.map((worker) => {
                                    const selected = worker.id === activeWorker.id;
                                    return (
                                        <button
                                            key={worker.id}
                                            type="button"
                                            onClick={() => {
                                                dispatch(setActiveWorker(worker.id));
                                                setIsSwitcherOpen(false);
                                            }}
                                            className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-left transition ${
                                                selected
                                                    ? 'bg-blue-600/15 text-white border border-blue-500/30'
                                                    : 'hover:bg-slate-900 text-slate-300'
                                            }`}
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <img
                                                    src={worker.avatar}
                                                    alt={worker.name}
                                                    className="w-7 h-7 rounded-lg object-cover shrink-0"
                                                />
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold truncate">
                                                        {worker.name}
                                                    </p>
                                                    <p className="text-[10px] text-slate-400 truncate">
                                                        {worker.bay} • {worker.specialization}
                                                    </p>
                                                </div>
                                            </div>
                                            {selected && (
                                                <Check size={14} className="text-blue-400 shrink-0" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="p-2 border-t border-slate-800 bg-slate-900/50">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsSwitcherOpen(false);
                                        navigate('/client-ob');
                                    }}
                                    className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition"
                                >
                                    <ArrowLeftRight size={14} /> Перейти в кабинет клиента
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};
