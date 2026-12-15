import { CalendarDays, Package, ClipboardPlus } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAppSelector } from '../../../store/hooks';

const workerNavItems = [
    { to: '/worker-ob', label: 'Календарь', icon: CalendarDays, end: true },
    { to: '/worker-ob/warehouse', label: 'Склад', icon: Package, end: false },
    { to: '/worker-ob/restock', label: 'Дозакупка', icon: ClipboardPlus, end: false },
];

export const WorkerNavBar = () => {
    const restockCount = useAppSelector((state) =>
        state.worker.restockDraft.reduce((sum, item) => sum + item.quantity, 0)
    );

    return (
        <>
            <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
                {workerNavItems.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            `flex items-center gap-2 px-4 py-2 rounded-lg text-xs transition ${
                                isActive
                                    ? 'font-semibold bg-blue-600 text-white shadow-md'
                                    : 'font-medium text-slate-400 hover:text-white'
                            }`
                        }
                    >
                        <Icon size={16} />
                        <span>{label}</span>
                        {to === '/worker-ob/restock' && restockCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-extrabold">
                                {restockCount}
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Мобильная нижняя навигация */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-800 px-2 py-1.5 flex items-center justify-around">
                {workerNavItems.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            `relative flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] transition ${
                                isActive
                                    ? 'font-semibold text-blue-400 bg-blue-600/10'
                                    : 'font-medium text-slate-400 hover:text-white'
                            }`
                        }
                    >
                        <Icon size={18} />
                        <span>{label}</span>
                        {to === '/worker-ob/restock' && restockCount > 0 && (
                            <span className="absolute top-1 right-2 px-1.5 rounded-full bg-amber-500 text-slate-950 text-[9px] font-extrabold">
                                {restockCount}
                            </span>
                        )}
                    </NavLink>
                ))}
            </nav>
        </>
    );
};
