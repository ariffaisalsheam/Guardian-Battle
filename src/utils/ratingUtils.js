// Rating tier definitions with thresholds and benefits
export const RATING_TIERS = [
    {
        name: 'BRONZE',
        minRating: 0,
        maxRating: 999,
        color: 'text-orange-700',
        border: 'border-orange-700',
        bg: 'bg-orange-700/10',
        shadow: 'shadow-[0_0_20px_rgba(194,65,12,0.3)]',
        icon: '🥉',
        benefits: [
            'Base coin rewards',
            'Standard matchmaking',
            'Access to basic items'
        ]
    },
    {
        name: 'SILVER',
        minRating: 1000,
        maxRating: 1199,
        color: 'text-gray-400',
        border: 'border-gray-400',
        bg: 'bg-gray-400/10',
        shadow: 'shadow-[0_0_20px_rgba(156,163,175,0.3)]',
        icon: '🥈',
        benefits: [
            '+5% coin rewards',
            'Improved matchmaking',
            'Unlock silver badges',
            'Priority support'
        ]
    },
    {
        name: 'GOLD',
        minRating: 1200,
        maxRating: 1399,
        color: 'text-yellow-500',
        border: 'border-yellow-500',
        bg: 'bg-yellow-500/10',
        shadow: 'shadow-[0_0_20px_rgba(234,179,8,0.4)]',
        icon: '🥇',
        benefits: [
            '+10% coin rewards',
            'Ranked matchmaking',
            'Unlock gold badges',
            'Access to premium items',
            'Weekly bonus rewards'
        ]
    },
    {
        name: 'PLATINUM',
        minRating: 1400,
        maxRating: 1599,
        color: 'text-cyan-400',
        border: 'border-cyan-400',
        bg: 'bg-cyan-400/10',
        shadow: 'shadow-[0_0_20px_rgba(34,211,238,0.4)]',
        icon: '💎',
        benefits: [
            '+15% coin rewards',
            'Elite matchmaking',
            'Unlock platinum badges',
            'Exclusive items access',
            'Daily bonus multiplier x1.5',
            'Custom profile effects'
        ]
    },
    {
        name: 'DIAMOND',
        minRating: 1600,
        maxRating: 1799,
        color: 'text-blue-400',
        border: 'border-blue-400',
        bg: 'bg-blue-400/10',
        shadow: 'shadow-[0_0_20px_rgba(96,165,250,0.5)]',
        icon: '💠',
        benefits: [
            '+25% coin rewards',
            'Diamond matchmaking',
            'Unlock diamond badges',
            'Diamond exclusive items',
            'Daily bonus multiplier x2',
            'Premium profile effects',
            'Tournament qualification'
        ]
    },
    {
        name: 'LEGEND',
        minRating: 1800,
        maxRating: 9999,
        color: 'text-neon-magenta',
        border: 'border-neon-magenta',
        bg: 'bg-neon-magenta/10',
        shadow: 'shadow-[0_0_30px_rgba(255,0,255,0.6)]',
        icon: '👑',
        benefits: [
            '+50% coin rewards',
            'Legendary matchmaking',
            'Unlock legendary badges',
            'All exclusive items',
            'Daily bonus multiplier x3',
            'Legendary profile effects',
            'Priority tournament seeding',
            'Hall of Legends recognition'
        ]
    }
];

/**
 * Get rating tier based on current rating
 */
export const getRatingTier = (rating) => {
    for (let i = RATING_TIERS.length - 1; i >= 0; i--) {
        if (rating >= RATING_TIERS[i].minRating) {
            return RATING_TIERS[i];
        }
    }
    return RATING_TIERS[0]; // Default to Bronze
};

/**
 * Calculate expected win probability using ELO formula
 * @param {number} playerRating - Current player's rating
 * @param {number} opponentRating - Opponent's rating
 * @returns {number} Expected win probability (0-1)
 */
const getExpectedScore = (playerRating, opponentRating) => {
    return 1 / (1 + Math.pow(10, (opponentRating - playerRating) / 400));
};

/**
 * Calculate rating change based on ELO system
 * @param {number} playerRating - Current player's rating
 * @param {number} opponentRating - Opponent's rating (defaults to 1000 for AI)
 * @param {boolean} won - Whether the player won
 * @param {number} kFactor - K-factor for rating calculation (default 32)
 * @returns {number} Rating change (positive or negative)
 */
export const calculateRatingChange = (playerRating, opponentRating = 1000, won, kFactor = 32) => {
    const expectedScore = getExpectedScore(playerRating, opponentRating);
    const actualScore = won ? 1 : 0;
    const ratingChange = Math.round(kFactor * (actualScore - expectedScore));

    return ratingChange;
};

/**
 * Get the next rating tier
 */
export const getNextTier = (currentRating) => {
    const currentTier = getRatingTier(currentRating);
    const currentTierIndex = RATING_TIERS.findIndex(t => t.name === currentTier.name);

    if (currentTierIndex < RATING_TIERS.length - 1) {
        return RATING_TIERS[currentTierIndex + 1];
    }

    return null; // Already at max tier
};

/**
 * Get rating progress within current tier
 */
export const getRatingProgress = (currentRating) => {
    const tier = getRatingTier(currentRating);
    const tierRange = tier.maxRating - tier.minRating;
    const progressInTier = currentRating - tier.minRating;
    const percent = Math.min(100, Math.max(0, (progressInTier / tierRange) * 100));

    return {
        tier,
        minRating: tier.minRating,
        maxRating: tier.maxRating,
        currentRating,
        ratingProgress: progressInTier,
        ratingNeeded: tierRange,
        percent
    };
};
