import React from 'react';
import { MessageSquare, Send, Wrench } from 'lucide-react';

export const ClientWorkerChat: React.FC = () => {
    return (
        <section className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-lg flex flex-col">
            {/* Шапка чата */}
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-blue-600/15 text-blue-400">
                        <MessageSquare size={18} />
                    </div>
                    <div>
                        <h3 className="text-xs font-bold text-white">Чат с мастером СТО</h3>
                        <p className="text-[11px] text-slate-400">
                            Прямая связь с закреплённым специалистом
                        </p>
                    </div>
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                    <Wrench size={11} className="text-slate-400" /> Оболочка чата
                </span>
            </div>

            {/* Область сообщений (пока пустое состояние) */}
            <div className="p-6 min-h-[180px] flex flex-col items-center justify-center text-center bg-slate-950/40">
                <div className="w-10 h-10 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mb-3">
                    <MessageSquare size={18} />
                </div>
                <p className="text-xs font-semibold text-slate-300">
                    Переписка с мастером пока пуста
                </p>
                <p className="text-[11px] text-slate-500 max-w-sm mt-1">
                    Здесь будут отображаться сообщения, фотоотчёты и согласования работ во время обслуживания автомобиля.
                </p>
            </div>

            {/* Поле ввода (оболочка) */}
            <div className="p-3 border-t border-slate-800 bg-slate-900/60 flex items-center gap-2">
                <input
                    type="text"
                    disabled
                    placeholder="Написать мастеру (доступно при активном заказ-наряде)..."
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400 placeholder-slate-500 cursor-not-allowed outline-none"
                />
                <button
                    type="button"
                    disabled
                    className="p-2.5 rounded-xl bg-slate-800 text-slate-500 cursor-not-allowed"
                    title="Чат будет активирован при подключении к серверу"
                >
                    <Send size={16} />
                </button>
            </div>
        </section>
    );
};
