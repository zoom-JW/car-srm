import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    AlertTriangle,
    FileText,
    PhoneCall,
    ChevronRight,
    X,
    MapPin,
    Clock,
    CheckCircle2,
} from 'lucide-react';

export const ClientSosButton: React.FC = () => {
    const navigate = useNavigate();
    const [activeModal, setActiveModal] = useState<'none' | 'sos' | 'contacts'>('none');
    const [sosSent, setSosSent] = useState(false);

    const handleSosConfirm = () => {
        setSosSent(true);
        setTimeout(() => {
            setSosSent(false);
            setActiveModal('none');
        }, 2000);
    };

    return (
        <>
            <section className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <button
                    type="button"
                    onClick={() => navigate('/client-ob/history')}
                    className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between transition group text-left"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-800 text-blue-400 group-hover:scale-110 transition">
                            <FileText size={18} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-white">Сметы и чеки</p>
                            <p className="text-[10px] text-slate-400">Архив документов</p>
                        </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-600 group-hover:text-slate-400 transition" />
                </button>

                <button
                    type="button"
                    onClick={() => setActiveModal('sos')}
                    className="bg-slate-900/60 hover:bg-red-950/20 border border-slate-800 hover:border-red-900/40 rounded-2xl p-4 flex items-center justify-between transition group text-left"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-red-500/10 text-red-400 group-hover:scale-110 transition">
                            <AlertTriangle size={18} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-white">SOS / Эвакуатор</p>
                            <p className="text-[10px] text-red-400/80">Экстренная помощь</p>
                        </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-600 group-hover:text-slate-400 transition" />
                </button>

                <button
                    type="button"
                    onClick={() => setActiveModal('contacts')}
                    className="bg-slate-900/60 hover:bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between transition group text-left"
                >
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-slate-800 text-emerald-400 group-hover:scale-110 transition">
                            <PhoneCall size={18} />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-white">Контакты СТО</p>
                            <p className="text-[10px] text-slate-400">Пн-Сб: 09:00 - 19:00</p>
                        </div>
                    </div>
                    <ChevronRight size={16} className="text-slate-600 group-hover:text-slate-400 transition" />
                </button>
            </section>

            {/* Модалка SOS */}
            {activeModal === 'sos' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
                    <div className="w-full max-w-sm bg-[#0F172A] border border-red-900/40 rounded-3xl p-6 space-y-4 shadow-2xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <h3 className="text-base font-bold text-white flex items-center gap-2">
                                <AlertTriangle size={18} className="text-red-400" /> Экстренная помощь
                            </h3>
                            <button
                                type="button"
                                onClick={() => setActiveModal('none')}
                                className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {sosSent ? (
                            <div className="py-4 text-center space-y-2 text-emerald-400">
                                <CheckCircle2 size={28} className="mx-auto" />
                                <p className="text-xs font-semibold">
                                    Заявка на эвакуатор отправлена! Диспетчер перезвонит в течение 2 минут.
                                </p>
                            </div>
                        ) : (
                            <>
                                <p className="text-xs text-slate-300 leading-relaxed">
                                    Круглосуточная подача эвакуатора до нашего автосервиса AutoMaster. Среднее время ожидания по городу — 25 минут.
                                </p>
                                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                                    Горячая линия: <span className="font-bold text-white">+373 60 911 911</span>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleSosConfirm}
                                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition"
                                >
                                    Запросить эвакуатор
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {/* Модалка Контакты СТО */}
            {activeModal === 'contacts' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
                    <div className="w-full max-w-sm bg-[#0F172A] border border-slate-800 rounded-3xl p-6 space-y-4 shadow-2xl">
                        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                            <h3 className="text-base font-bold text-white flex items-center gap-2">
                                <PhoneCall size={18} className="text-emerald-400" /> Контакты СТО
                            </h3>
                            <button
                                type="button"
                                onClick={() => setActiveModal('none')}
                                className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        <div className="space-y-3 text-xs">
                            <div className="flex items-start gap-2.5 text-slate-300">
                                <MapPin size={15} className="text-blue-400 shrink-0 mt-0.5" />
                                <span>ул. Автомастеров, 42, Кишинёв (Бокс №1–5)</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-slate-300">
                                <Clock size={15} className="text-blue-400 shrink-0" />
                                <span>Пн–Сб: 09:00 – 19:00, Вс: выходной</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-slate-300">
                                <PhoneCall size={15} className="text-emerald-400 shrink-0" />
                                <span className="font-semibold text-white">+373 22 000 111</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
