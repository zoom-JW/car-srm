import React, { useCallback, useMemo, useState } from 'react';
import {
    ShoppingCart,
    Search,
    Sparkles,
    Plus,
    Minus,
    Trash2,
    X,
    CheckCircle2,
    Car,
    Wallet,
    Store,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import {
    addCart,
    clearCart,
    decrementQuantity,
    removeFromCart,
    setCarFilter,
    setCategory,
    setSearchQuery,
    toggleCartModal,
} from '../../../store/clientCatalogSlice';
import { addSpentAmount, spendFromWallet } from '../../../store/authSlice';
import { addPurchaseRecord } from '../../../store/clientHistorySlice';
import { ClientStoreItem } from '../../../data/mockClientCatalogData';
import { CatalogProductCard } from '../components/CatalogProductCard';

const CATEGORY_TABS = [
    { id: 'ALL', label: 'Все товары' },
    { id: 'OIL_FLUIDS', label: 'Масла и жидкости' },
    { id: 'AUTO_CHEMISTRY', label: 'Воск и автохимия' },
    { id: 'CLOTHS_WAX', label: 'Ветошь и микрофибра' },
];

const PROMO_BUNDLES = [
    {
        id: 'promo-winter',
        title: 'Зимний набор для кузова и стёкол',
        subtitle: 'Омыватель -20°C + Быстрый воск-гидрофоб + Вафельная салфетка',
        productIds: ['prod-oil-04', 'prod-chem-01', 'prod-cloth-04'],
        badge: 'Хит сезона',
    },
    {
        id: 'promo-interior',
        title: 'Идеальный салон и сушка',
        subtitle: 'Кондиционер кожи Leather Star + Микрофибра 5 шт. + Полотенце 1200 GSM',
        productIds: ['prod-chem-04', 'prod-cloth-01', 'prod-cloth-02'],
        badge: 'Выбор клиентов',
    },
];

export const ClientCatalogPage: React.FC = () => {
    const dispatch = useAppDispatch();
    const {
        products,
        selectedCategory,
        selectedCarFilter,
        searchQuery,
        cart,
        isCartOpen,
    } = useAppSelector((state) => state.catalog);
    const { user, walletBalance } = useAppSelector((state) => state.auth);

    const [paymentMethod, setPaymentMethod] = useState<'WALLET' | 'ON_SITE'>('WALLET');
    const [orderMessage, setOrderMessage] = useState<string>('');
    const [orderError, setOrderError] = useState<string>('');

    // Исключаем запчасти/фильтры — оставляем только стандартные расходники, масла, химию и ветошь
    const standardProducts = useMemo(
        () => products.filter((p) => p.category !== 'FILTERS'),
        [products]
    );

    const filteredProducts = useMemo(() => {
        return standardProducts.filter((product) => {
            const matchesCategory =
                selectedCategory === 'ALL' || product.category === selectedCategory;
            const matchesCar =
                selectedCarFilter === 'ALL' ||
                product.compatibleCars.includes('ALL') ||
                product.compatibleCars.includes(selectedCarFilter);
            const q = searchQuery.trim().toLowerCase();
            const matchesSearch =
                !q ||
                product.name.toLowerCase().includes(q) ||
                product.specs.toLowerCase().includes(q) ||
                product.compatibilityNote.toLowerCase().includes(q);

            return matchesCategory && matchesCar && matchesSearch;
        });
    }, [standardProducts, selectedCategory, selectedCarFilter, searchQuery]);

    const { totalCartCount, subtotal, discountRate, discountAmount, finalTotal } = useMemo(() => {
        const count = cart.reduce((sum, ci) => sum + ci.quantity, 0);
        const sub = cart.reduce((sum, ci) => sum + ci.item.price * ci.quantity, 0);
        const rate = user?.discountRate ?? 0;
        const discount = Math.round((sub * rate) / 100);
        return {
            totalCartCount: count,
            subtotal: sub,
            discountRate: rate,
            discountAmount: discount,
            finalTotal: sub - discount,
        };
    }, [cart, user?.discountRate]);

    // Мемоизированные колбеки для предотвращения лишних ререндеров CatalogProductCard
    const handleAddProduct = useCallback(
        (item: ClientStoreItem) => {
            dispatch(addCart(item));
        },
        [dispatch]
    );

    const handleDecrementProduct = useCallback(
        (id: string) => {
            dispatch(decrementQuantity(id));
        },
        [dispatch]
    );

    const handleAddBundle = (productIds: string[]) => {
        productIds.forEach((id) => {
            const item = standardProducts.find((p) => p.id === id);
            if (item && item.inStock) {
                dispatch(addCart(item));
            }
        });
        dispatch(toggleCartModal(true));
    };

    const handleCheckout = () => {
        if (cart.length === 0) return;

        if (paymentMethod === 'WALLET' && walletBalance < finalTotal) {
            setOrderError(
                `Недостаточно средств на кошельке (нужно ${finalTotal} MDL, доступно ${walletBalance} MDL). Пополните кошелёк в профиле или выберите оплату на СТО.`
            );
            return;
        }

        if (paymentMethod === 'WALLET') {
            dispatch(spendFromWallet(finalTotal));
        }
        dispatch(addSpentAmount(finalTotal));

        const selectedCar = user?.cars.find((c) => c.id === selectedCarFilter);

        dispatch(
            addPurchaseRecord({
                id: `ord-${Date.now().toString().slice(-4)}`,
                type: 'PURCHASE',
                title: `Покупка в каталоге (${totalCartCount} шт.)`,
                date: new Date().toISOString().slice(0, 10),
                carId: selectedCar?.id,
                carName: selectedCar ? `${selectedCar.brand} ${selectedCar.model}` : undefined,
                status: paymentMethod === 'WALLET' ? 'PAID' : 'SCHEDULED',
                totalAmount: finalTotal,
                paymentMethod,
                items: cart.map((ci) => `${ci.item.name} × ${ci.quantity}`),
            })
        );

        dispatch(clearCart());
        setOrderError('');
        setOrderMessage('Заказ успешно оформлен и добавлен в вашу историю!');
        setTimeout(() => {
            setOrderMessage('');
            dispatch(toggleCartModal(false));
        }, 2000);
    };

    return (
        <main className="max-w-5xl mx-auto px-4 mt-6 space-y-6">
            {/* Заголовок и кнопка корзины */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-white tracking-tight">
                        Каталог автотоваров и ухода
                    </h1>
                    <p className="text-xs text-slate-400 mt-1">
                        Масла, автохимия, воск и микрофибра для самостоятельного ухода за автомобилем
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => dispatch(toggleCartModal(true))}
                    className="inline-flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition shadow-lg shadow-blue-600/20 shrink-0"
                >
                    <ShoppingCart size={16} />
                    <span>Корзина</span>
                    {totalCartCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-white text-blue-700 text-[11px] font-extrabold">
                            {totalCartCount}
                        </span>
                    )}
                </button>
            </div>

            {/* Спецпредложения (готовые наборы) */}
            <section className="space-y-3">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Sparkles size={14} className="text-amber-400" /> Спецпредложения и готовые наборы
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {PROMO_BUNDLES.map((bundle) => {
                        const bundleTotal = bundle.productIds.reduce((sum, id) => {
                            const found = standardProducts.find((p) => p.id === id);
                            return sum + (found?.price ?? 0);
                        }, 0);

                        return (
                            <div
                                key={bundle.id}
                                className="bg-gradient-to-br from-slate-900 to-[#162038] border border-slate-800 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-blue-500/40 transition"
                            >
                                <div>
                                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-2">
                                        {bundle.badge}
                                    </span>
                                    <h3 className="text-base font-bold text-white">{bundle.title}</h3>
                                    <p className="text-xs text-slate-400 mt-1">{bundle.subtitle}</p>
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t border-slate-800/80">
                                    <span className="text-sm font-extrabold text-white">
                                        {bundleTotal} MDL
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => handleAddBundle(bundle.productIds)}
                                        className="px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white border border-blue-500/30 text-xs font-semibold transition"
                                    >
                                        Добавить набор
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Поиск и фильтры */}
            <section className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-4">
                <div className="flex flex-col md:flex-row gap-3">
                    <div className="relative flex-1">
                        <Search
                            size={16}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
                            placeholder="Поиск по названию, составу или назначению..."
                            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 outline-none focus:border-blue-500"
                        />
                    </div>

                    {user && user.cars.length > 0 && (
                        <div className="flex items-center gap-2">
                            <Car size={16} className="text-slate-400 shrink-0" />
                            <select
                                value={selectedCarFilter}
                                onChange={(e) => dispatch(setCarFilter(e.target.value))}
                                className="px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white outline-none focus:border-blue-500"
                            >
                                <option value="ALL">Для всех автомобилей</option>
                                {user.cars.map((car) => (
                                    <option key={car.id} value={car.id}>
                                        {car.brand} {car.model} ({car.licensePlate})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </div>

                {/* Категории */}
                <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {CATEGORY_TABS.map((tab) => {
                        const active = selectedCategory === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => dispatch(setCategory(tab.id))}
                                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition shrink-0 ${
                                    active
                                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                                        : 'bg-slate-950/70 text-slate-400 hover:text-white border border-slate-800'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* Сетка товаров */}
            {filteredProducts.length === 0 ? (
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-400">
                    По вашему запросу товаров не найдено. Попробуйте сбросить фильтры.
                </div>
            ) : (
                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredProducts.map((product) => {
                        const cartItem = cart.find((ci) => ci.item.id === product.id);
                        return (
                            <CatalogProductCard
                                key={product.id}
                                product={product}
                                quantityInCart={cartItem?.quantity ?? 0}
                                onAdd={handleAddProduct}
                                onDecrement={handleDecrementProduct}
                            />
                        );
                    })}
                </section>
            )}

            {/* Выдвижная панель корзины */}
            {isCartOpen && (
                <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
                    <div className="w-full max-w-md bg-[#0F172A] border-l border-slate-800 h-full flex flex-col justify-between p-5 shadow-2xl">
                        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                            <h2 className="text-base font-bold text-white flex items-center gap-2">
                                <ShoppingCart size={18} className="text-blue-400" /> Корзина ({totalCartCount})
                            </h2>
                            <button
                                type="button"
                                onClick={() => dispatch(toggleCartModal(false))}
                                className="p-2 rounded-xl bg-slate-900 text-slate-400 hover:text-white transition"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto py-4 space-y-3">
                            {orderMessage && (
                                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                                    <CheckCircle2 size={18} /> {orderMessage}
                                </div>
                            )}

                            {orderError && (
                                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
                                    {orderError}
                                </div>
                            )}

                            {cart.length === 0 && !orderMessage ? (
                                <p className="text-center text-sm text-slate-400 py-12">
                                    Корзина пока пуста. Выберите товары из каталога.
                                </p>
                            ) : (
                                cart.map(({ item, quantity }) => (
                                    <div
                                        key={item.id}
                                        className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-white truncate">{item.name}</p>
                                            <p className="text-[11px] text-slate-400 mt-0.5">
                                                {item.price} MDL × {quantity} ={' '}
                                                <span className="text-slate-200 font-semibold">
                                                    {item.price * quantity} MDL
                                                </span>
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => dispatch(decrementQuantity(item.id))}
                                                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                                            >
                                                <Minus size={12} />
                                            </button>
                                            <span className="text-xs font-bold text-white w-5 text-center">
                                                {quantity}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => dispatch(addCart(item))}
                                                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                                            >
                                                <Plus size={12} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => dispatch(removeFromCart(item.id))}
                                                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 ml-1"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div className="pt-4 border-t border-slate-800 space-y-4">
                                {/* Способ оплаты */}
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPaymentMethod('WALLET');
                                            setOrderError('');
                                        }}
                                        className={`p-2.5 rounded-xl border text-left transition ${
                                            paymentMethod === 'WALLET'
                                                ? 'border-blue-500 bg-blue-500/10 text-white'
                                                : 'border-slate-800 bg-slate-900 text-slate-400'
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                                            <Wallet size={14} /> Кошелёк
                                        </div>
                                        <p className="text-[10px] text-slate-400 mt-0.5">
                                            Баланс: {walletBalance} MDL
                                        </p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPaymentMethod('ON_SITE');
                                            setOrderError('');
                                        }}
                                        className={`p-2.5 rounded-xl border text-left transition ${
                                            paymentMethod === 'ON_SITE'
                                                ? 'border-blue-500 bg-blue-500/10 text-white'
                                                : 'border-slate-800 bg-slate-900 text-slate-400'
                                        }`}
                                    >
                                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                                            <Store size={14} /> На СТО
                                        </div>
                                        <p className="text-[10px] text-slate-400 mt-0.5">При получении</p>
                                    </button>
                                </div>

                                <div className="space-y-1 text-xs">
                                    <div className="flex justify-between text-slate-400">
                                        <span>Сумма:</span>
                                        <span>{subtotal} MDL</span>
                                    </div>
                                    {discountRate > 0 && (
                                        <div className="flex justify-between text-emerald-400">
                                            <span>Скидка клиента ({discountRate}%):</span>
                                            <span>-{discountAmount} MDL</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between text-base font-extrabold text-white pt-1">
                                        <span>Итого:</span>
                                        <span>{finalTotal} MDL</span>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleCheckout}
                                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-lg shadow-emerald-600/20"
                                >
                                    Оформить заказ
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </main>
    );
};
