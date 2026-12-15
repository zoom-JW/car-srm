export type LoyaltyTierId = 'START' | 'BRONZE' | 'SILVER' | 'GOLD' | 'DIAMOND';

export interface LoyaltyTier {
    id: LoyaltyTierId;
    label: string;
    minSpent: number;
    discount: number;
    badgeClass: string;
    barGradient: string;
}

export const LOYALTY_TIERS: LoyaltyTier[] = [
    {
        id: 'START',
        label: 'Старт',
        minSpent: 0,
        discount: 0,
        badgeClass: 'bg-slate-800 text-slate-300 border-slate-700',
        barGradient: 'from-slate-500 to-slate-400',
    },
    {
        id: 'BRONZE',
        label: 'Бронза',
        minSpent: 10000,
        discount: 5,
        badgeClass: 'bg-amber-900/30 text-amber-400 border-amber-700/40',
        barGradient: 'from-amber-700 to-amber-500',
    },
    {
        id: 'SILVER',
        label: 'Серебро',
        minSpent: 25000,
        discount: 7,
        badgeClass: 'bg-slate-300/15 text-slate-200 border-slate-400/30',
        barGradient: 'from-slate-400 to-slate-200',
    },
    {
        id: 'GOLD',
        label: 'Золото',
        minSpent: 50000,
        discount: 12,
        badgeClass: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
        barGradient: 'from-yellow-500 to-amber-300',
    },
    {
        id: 'DIAMOND',
        label: 'Бриллиант',
        minSpent: 100000,
        discount: 15,
        badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
        barGradient: 'from-cyan-500 via-blue-400 to-indigo-400',
    },
];

export const MAX_LOYALTY_SPENT = 100000;

export function getLoyaltyInfo(totalSpent: number) {
    let currentTier = LOYALTY_TIERS[0];
    for (const tier of LOYALTY_TIERS) {
        if (totalSpent >= tier.minSpent) {
            currentTier = tier;
        }
    }

    const currentIndex = LOYALTY_TIERS.findIndex((t) => t.id === currentTier.id);
    const nextTier =
        currentIndex < LOYALTY_TIERS.length - 1 ? LOYALTY_TIERS[currentIndex + 1] : null;

    const remainingToNext = nextTier ? Math.max(0, nextTier.minSpent - totalSpent) : 0;
    const progressPercent = Math.min(100, Math.max(0, (totalSpent / MAX_LOYALTY_SPENT) * 100));

    return {
        currentTier,
        nextTier,
        remainingToNext,
        progressPercent,
    };
}
