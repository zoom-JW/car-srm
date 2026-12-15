import { useEffect, useRef, useState } from 'react';
import {
    Wrench,
    Calendar,
    Bell,
    CheckCheck,
    Gift,
    Sparkles,
    Info,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

import { ClientNavBar } from './ClientNavBar';
import { useAppSelector } from '../../../store/hooks';

interface ClientNotification {
    id: string;
    title: string;
    message: string;
    time: string;
    read: boolean;
    type: 'service' | 'bonus' | 'promo';
    link?: string;
}

const INITIAL_NOTIFICATIONS: ClientNotification[] = [
    {
        id: 'notif-1',
        title: 'Диагностика в работе',
        message: 'Мастер Иван Сергеев приступил к диагностике вашей Tesla Model Y.',
        time: '15 мин назад',
        read: false,
        type: 'service',
        link: '/client-ob/history',
    },
    {
        id: 'notif-2',
        title: 'Начислено +150 бонусов',
        message: 'Спасибо за визит! Бонусы уже доступны в вашем профиле.',
        time: '2 часа назад',
        read: false,
        type: 'bonus',
        link: '/client-ob/profile',
    },
    {
        id: 'notif-3',
        title: 'Зимний набор со скидкой',
        message: 'Омыватель -20°C + воск + салфетка в каталоге автотоваров.',
        time: 'Вчера',
        read: true,
        type: 'promo',
        link: '/client-ob/catalog',
    },
];

export const ClientHeader = () => {
    const user = useAppSelector((state) => state.auth.user);
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState<ClientNotification[]>(INITIAL_NOTIFICATIONS);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const notifRef = useRef<HTMLDivElement>(null);

    const unreadCount = notifications.filter((n) => !n.read).length;

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
                setIsNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkAllRead = () => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    };

    const handleNotificationClick = (notif: ClientNotification) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
        );
        setIsNotifOpen(false);
        if (notif.link) {
            navigate(notif.link);
        }
    };

    const renderIcon = (type: ClientNotification['type']) => {
        if (type === 'bonus') return <Gift size={15} className="text-amber-400" />;
        if (type === 'promo') return <Sparkles size={15} className="text-emerald-400" />;
        return <Info size={15} className="text-blue-400" />;
    };

    return (
        <header className="sticky top-0 z-50 bg-[#0F172A]/85 backdrop-blur-md border-b border-slate-800">
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
                <Link to="/client-ob" className="flex items-center gap-2.5">
                    <div className="bg-blue-600 text-white p-2 rounded-xl shadow-lg shadow-blue-500/20">
                        <Wrench size={20} />
                    </div>
                    <span className="text-lg font-bold tracking-tight text-white">
                        Auto<span className="text-blue-500">Master</span> CRM
                    </span>
                </Link>

                <ClientNavBar />

                <div className="flex items-center gap-3">
                    <Link
                        to="/client-ob/booking"
                        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition shadow-lg shadow-emerald-600/20 flex items-center gap-2 shrink-0"
                    >
                        <Calendar size={15} />
                        <span className="hidden md:inline">Записаться на СТО</span>
                    </Link>

                    {/* Колокольчик уведомлений */}
                    <div className="relative" ref={notifRef}>
                        <button
                            type="button"
                            onClick={() => setIsNotifOpen((prev) => !prev)}
                            className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
                            aria-label="Уведомления"
                        >
                            <Bell size={18} />
                            {unreadCount > 0 && (
                                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        {isNotifOpen && (
                            <div className="absolute right-0 mt-2 w-80 bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50">
                                <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                                    <span className="text-xs font-bold text-white">
                                        Уведомления {unreadCount > 0 && `(${unreadCount})`}
                                    </span>
                                    {unreadCount > 0 && (
                                        <button
                                            type="button"
                                            onClick={handleMarkAllRead}
                                            className="inline-flex items-center gap-1 text-[11px] text-blue-400 hover:text-blue-300 font-semibold"
                                        >
                                            <CheckCheck size={13} /> Прочитать все
                                        </button>
                                    )}
                                </div>

                                <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/70">
                                    {notifications.map((notif) => (
                                        <button
                                            key={notif.id}
                                            type="button"
                                            onClick={() => handleNotificationClick(notif)}
                                            className={`w-full text-left px-4 py-3 hover:bg-slate-900/90 transition flex items-start gap-3 ${
                                                !notif.read ? 'bg-blue-600/5' : ''
                                            }`}
                                        >
                                            <div className="p-2 rounded-xl bg-slate-900 border border-slate-800 shrink-0 mt-0.5">
                                                {renderIcon(notif.type)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="text-xs font-bold text-white truncate">
                                                        {notif.title}
                                                    </p>
                                                    {!notif.read && (
                                                        <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
                                                    )}
                                                </div>
                                                <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                                                    {notif.message}
                                                </p>
                                                <p className="text-[10px] text-slate-500 mt-1">
                                                    {notif.time}
                                                </p>
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <Link
                        to="/client-ob/profile"
                        className="flex items-center gap-2 p-1 pl-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition"
                    >
                        <span className="text-xs font-semibold hidden sm:inline">
                            {user?.name || 'Профиль'}
                        </span>
                        <img
                            src={
                                user?.avatar ||
                                'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80'
                            }
                            alt="Профиль"
                            className="w-8 h-8 rounded-lg object-cover"
                        />
                    </Link>
                </div>
            </div>
        </header>
    );
};
