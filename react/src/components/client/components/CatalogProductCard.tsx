import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { ClientStoreItem } from '../../../data/mockClientCatalogData';

interface CatalogProductCardProps {
    product: ClientStoreItem;
    quantityInCart: number;
    onAdd: (item: ClientStoreItem) => void;
    onDecrement: (id: string) => void;
}

/**
 * Мемоизированная карточка товара: не перерендеривается при изменении
 * состояния других карточек, поиска или открытии модалки корзины,
 * если её собственные пропсы (product, quantityInCart, колбеки) не изменились.
 */
export const CatalogProductCard: React.FC<CatalogProductCardProps> = React.memo(
    ({ product, quantityInCart, onAdd, onDecrement }) => {
        return (
            <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-slate-700 transition">
                <div>
                    <div className="relative h-40 bg-slate-950">
                        <img
                            src={product.image}
                            alt={product.name}
                            className="w-full h-full object-cover opacity-90"
                        />
                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-950/80 backdrop-blur-sm text-[10px] font-semibold text-slate-200 border border-slate-800">
                            {product.categoryLabel}
                        </span>
                    </div>
                    <div className="p-4 space-y-1.5">
                        <h3 className="text-sm font-bold text-white leading-snug">
                            {product.name}
                        </h3>
                        <p className="text-[11px] text-slate-400">{product.specs}</p>
                        <p className="text-[11px] text-blue-400/90 pt-1">
                            {product.compatibilityNote}
                        </p>
                    </div>
                </div>

                <div className="p-4 pt-0 flex items-center justify-between gap-2">
                    <span className="text-base font-extrabold text-white">
                        {product.price} MDL
                    </span>

                    {quantityInCart > 0 ? (
                        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded-xl p-1">
                            <button
                                type="button"
                                onClick={() => onDecrement(product.id)}
                                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition"
                            >
                                <Minus size={14} />
                            </button>
                            <span className="text-xs font-bold text-white px-1.5">
                                {quantityInCart}
                            </span>
                            <button
                                type="button"
                                onClick={() => onAdd(product)}
                                className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-300 transition"
                            >
                                <Plus size={14} />
                            </button>
                        </div>
                    ) : (
                        <button
                            type="button"
                            disabled={!product.inStock}
                            onClick={() => onAdd(product)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                                product.inStock
                                    ? 'bg-blue-600 hover:bg-blue-500 text-white'
                                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                        >
                            {product.inStock ? 'В корзину' : 'Нет в наличии'}
                        </button>
                    )}
                </div>
            </div>
        );
    }
);

CatalogProductCard.displayName = 'CatalogProductCard';
