import {
    Car,
    ShoppingBag,
    History,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';

const navItems = [
    { to: '/client-ob', label: 'Гараж', icon: Car, end: true },
    { to: '/client-ob/catalog', label: 'Каталог', icon: ShoppingBag, end: false },
    { to: '/client-ob/history', label: 'История и счета', icon: History, end: false },
];

export const ClientNavBar = () => {
    return (
        <>
            <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
                {navItems.map(({ to, label, icon: Icon, end }) => (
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
                        <Icon size={16} /> {label}
                    </NavLink>
                ))}
            </nav>

            {/* Мобильная нижняя навигация */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0F172A]/95 backdrop-blur-md border-t border-slate-800 px-2 py-1.5 flex items-center justify-around">
                {navItems.map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={end}
                        className={({ isActive }) =>
                            `flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] transition ${
                                isActive
                                    ? 'font-semibold text-blue-400 bg-blue-600/10'
                                    : 'font-medium text-slate-400 hover:text-white'
                            }`
                        }
                    >
                        <Icon size={18} />
                        <span>{label}</span>
                    </NavLink>
                ))}
            </nav>
        </>
    );
};
