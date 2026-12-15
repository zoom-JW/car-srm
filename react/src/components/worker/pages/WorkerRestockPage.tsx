import React, { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    CheckCircle2,
    ClipboardPlus,
    Clock,
    Package,
    Plus,
    Send,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
    addCustomRestockItem,
    removeFromRestock,
    submitRestockRequestAsync,
    updateRestockQty,
} from '../../../store/workerSlice';
import { RestockGroupList } from '../components/RestockGroupList';

export const WorkerRestockPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const { activeWorker, restockDraft, restockRequests, restockSubmitting } =
        useAppSelector((state) => state.worker);

    const [comment, setComment] = useState('');
    const [sentToast, setSentToast] = useState(false);

    // Ручное добавление позиции
    const [isAddingCustom, setIsAddingCustom] = useState(false);
    const [customName, setCustomName] = useState('');
    const [customArticle, setCustomArticle] = useState('');
    const [customCategory, setCustomCategory] = useState('Тормозная система');
    const [customQty, setCustomQty] = useState('2');
    const [customPrice, setCustomPrice] = useState('500');

    const { totalPositions, totalUnits, totalAmount } = useMemo(() => {
        return {
            totalPositions: restockDraft.length,
            totalUnits: restockDraft.reduce((sum, i) => sum + i.quantity, 0),
            totalAmount: restockDraft.reduce((sum, i) => sum + i.price * i.quantity, 0),
        };
    }, [restockDraft]);

    const handleUpdateQty = useCallback(
        (id: string, delta: number) => {
            dispatch(updateRestockQty({ id, delta }));
        },
        [dispatch]
    );

    const handleRemove = useCallback(
        (id: string) => {
            dispatch(removeFromRestock(id));
        },
        [dispatch]
    );

    const handleAddCustom = (e: React.FormEvent) => {
        e.preventDefault();
        if (!customName.trim()) return;

        dispatch(
            addCustomRestockItem({
                name: customName.trim(),
                article: customArticle.trim() || 'CUSTOM',
                categoryLabel: customCategory,
                quantity: Math.max(1, Number(customQty) || 1),
                price: Math.max(0, Number(customPrice) || 0),
            })
        );

        setCustomName('');
        setCustomArticle('');
        setCustomQty('2');
        setIsAddingCustom(false);
    };

    const handleSubmitToAdmin = async () => {
        if (restockDraft.length === 0) return;

        await dispatch(
            submitRestockRequestAsync({
                comment: comment.trim(),
                workerName: activeWorker.name,
                items: restockDraft,
            })
        );

        setComment('');
        setSentToast(true);
        setTimeout(() => setSentToast(false), 3000);
    };

    return (
        <main className="max-w-5xl mx-auto px-4 mt-6 space-y-6">
            {/* Шапка */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
                        <ClipboardPlus size={22} className="text-amber-400" /> Дозакупка товара
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                        Сгруппируйте необходимые детали со склада и отправьте заявку администратору на подтверждение
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setIsAddingCustom((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition"
                    >
                        <Plus size={15} /> {isAddingCustom ? 'Скрыть форму' : 'Добавить вручную'}
                    </button>
                    <Link
                        to="/worker-ob/warehouse"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs font-semibold transition"
                    >
                        <Package size={15} /> На склад
                    </Link>
                </div>
            </div>

            {sentToast && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 size={18} /> Заявка сгруппирована и отправлена администратору на подтверждение!
                </div>
            )}

            {/* Форма добавления произвольной позиции */}
            {isAddingCustom && (
                <form
                    onSubmit={handleAddCustom}
                    className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3"
                >
                    <input
                        type="text"
                        required
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="Название детали *"
                        className="md:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                    />
                    <input
                        type="text"
                        value={customArticle}
                        onChange={(e) => setCustomArticle(e.target.value)}
                        placeholder="Артикул"
                        className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                    />
                    <select
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value)}
                        className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                    >
                        <option value="Тормозная система">Тормозная система</option>
                        <option value="Фильтры">Фильтры</option>
                        <option value="Масла и жидкости">Масла и жидкости</option>
                        <option value="Расходники ТО">Расходники ТО</option>
                    </select>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            min="1"
                            value={customQty}
                            onChange={(e) => setCustomQty(e.target.value)}
                            placeholder="Кол-во"
                            className="w-20 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        />
                        <input
                            type="number"
                            min="0"
                            value={customPrice}
                            onChange={(e) => setCustomPrice(e.target.value)}
                            placeholder="Цена"
                            className="flex-1 px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                        />
                    </div>
                    <div className="sm:col-span-2 md:col-span-5 flex justify-end">
                        <button
                            type="submit"
                            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition"
                        >
                            Добавить в список
                        </button>
                    </div>
                </form>
            )}

            {/* Текущий сгруппированный список */}
            {restockDraft.length === 0 ? (
                <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-3xl p-10 text-center space-y-3">
                    <ClipboardPlus size={28} className="mx-auto text-slate-500" />
                    <p className="text-sm font-semibold text-slate-300">
                        Список дозакупки пока пуст
                    </p>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                        Перейдите во вкладку «Склад» и нажмите «+ В дозакупку» у нужных деталей, либо добавьте позицию вручную.
                    </p>
                </div>
            ) : (
                <div className="space-y-5">
                    <RestockGroupList
                        items={restockDraft}
                        onUpdateQty={handleUpdateQty}
                        onRemove={handleRemove}
                    />

                    {/* Итог и отправка админу */}
                    <section className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                                Комментарий для администратора <span className="text-slate-500">(необязательно)</span>
                            </label>
                            <textarea
                                rows={2}
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="Например: срочно для записи на завтра (Tesla Model Y, колодки заканчиваются)..."
                                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500 resize-none"
                            />
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-slate-800">
                            <div className="text-xs text-slate-400">
                                Позиций: <span className="text-white font-bold">{totalPositions}</span> •
                                Единиц товара: <span className="text-white font-bold">{totalUnits} шт.</span> •
                                Ориентировочная сумма:{' '}
                                <span className="text-base font-extrabold text-white">
                                    {totalAmount} MDL
                                </span>
                            </div>

                            <button
                                type="button"
                                disabled={restockSubmitting}
                                onClick={handleSubmitToAdmin}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-bold transition shadow-lg shadow-emerald-600/20"
                            >
                                <Send size={15} />
                                {restockSubmitting
                                    ? 'Отправка...'
                                    : 'Отправить админу на подтверждение'}
                            </button>
                        </div>
                    </section>
                </div>
            )}

            {/* История отправленных заявок админу */}
            {restockRequests.length > 0 && (
                <section className="space-y-3 pt-2">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Отправленные заявки администратору ({restockRequests.length})
                    </h2>
                    <div className="space-y-3">
                        {restockRequests.map((req) => (
                            <div
                                key={req.id}
                                className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 space-y-2.5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-xs font-mono text-slate-400">
                                            #{req.id}
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/25">
                                            <Clock size={11} /> Ожидает подтверждения админа
                                        </span>
                                    </div>
                                    <span className="text-xs text-slate-400">
                                        {req.createdAt} • {req.workerName}
                                    </span>
                                </div>

                                <ul className="text-xs text-slate-300 space-y-1">
                                    {req.items.map((item) => (
                                        <li key={item.id}>
                                            • {item.name} ({item.article}) —{' '}
                                            <span className="font-semibold text-white">
                                                {item.quantity} шт.
                                            </span>
                                        </li>
                                    ))}
                                </ul>

                                {req.comment && (
                                    <p className="text-[11px] text-slate-400 italic">
                                        Комментарий: «{req.comment}»
                                    </p>
                                )}

                                <div className="text-right text-xs font-extrabold text-white pt-1 border-t border-slate-800/70">
                                    Итого по заявке: {req.totalAmount} MDL
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </main>
    );
};
