// Comprehensive Achievements Configuration with Tiers and Better Icons

export const ACHIEVEMENT_TIERS = {
    COMMON: {
        name: 'Common',
        color: '#CD7F32',
        glow: 'rgba(205, 127, 50, 0.5)',
        border: 'border-[#CD7F32]'
    },
    RARE: {
        name: 'Rare',
        color: '#C0C0C0',
        glow: 'rgba(192, 192, 192, 0.5)',
        border: 'border-[#C0C0C0]'
    },
    EPIC: {
        name: 'Epic',
        color: '#FFD700',
        glow: 'rgba(255, 215, 0, 0.5)',
        border: 'border-[#FFD700]'
    },
    LEGENDARY: {
        name: 'Legendary',
        color: '#B9F2FF',
        glow: 'rgba(185, 242, 255, 0.5)',
        border: 'border-neon-cyan'
    }
};

export const ACHIEVEMENT_CATEGORIES = {
    COMBAT: 'Combat',
    PERFECTION: 'Perfect Play',
    STREAK: 'Win Streaks',
    CLASS: 'Class Mastery',
    ECONOMY: 'Economy',
    PROGRESSION: 'Progression',
    CUSTOMIZATION: 'Customization',
    SOCIAL: 'Social',
    PRACTICE: 'Practice Mode'
};

export const ACHIEVEMENTS = {
    // COMBAT ACHIEVEMENTS
    FIRST_BLOOD: {
        id: 'first_blood',
        name: 'First Blood',
        description: 'Win your first battle',
        icon: '🎯',
        category: ACHIEVEMENT_CATEGORIES.COMBAT,
        tier: ACHIEVEMENT_TIERS.COMMON,
        check: (stats) => stats.wins >= 1
    },
    WARRIOR_5: {
        id: 'warrior_5',
        name: 'Rising Warrior',
        description: 'Win 5 battles',
        icon: '⚔️',
        category: ACHIEVEMENT_CATEGORIES.COMBAT,
        tier: ACHIEVEMENT_TIERS.COMMON,
        check: (stats) => stats.wins >= 5
    },
    VETERAN_10: {
        id: 'veteran_10',
        name: 'Battle Veteran',
        description: 'Win 10 battles',
        icon: '🛡️',
        category: ACHIEVEMENT_CATEGORIES.COMBAT,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => stats.wins >= 10
    },
    CHAMPION_25: {
        id: 'champion_25',
        name: 'Champion',
        description: 'Win 25 battles',
        icon: '👑',
        category: ACHIEVEMENT_CATEGORIES.COMBAT,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => stats.wins >= 25
    },
    LEGEND_50: {
        id: 'legend_50',
        name: 'Living Legend',
        description: 'Win 50 battles',
        icon: '🏆',
        category: ACHIEVEMENT_CATEGORIES.COMBAT,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => stats.wins >= 50
    },
    IMMORTAL_100: {
        id: 'immortal_100',
        name: 'Immortal',
        description: 'Win 100 battles',
        icon: '💫',
        category: ACHIEVEMENT_CATEGORIES.COMBAT,
        tier: ACHIEVEMENT_TIERS.LEGENDARY,
        check: (stats) => stats.wins >= 100
    },

    // PERFECT PLAY ACHIEVEMENTS
    FLAWLESS_1: {
        id: 'flawless_1',
        name: 'Flawless Victory',
        description: 'Win a battle without taking damage',
        icon: '💎',
        category: ACHIEVEMENT_CATEGORIES.PERFECTION,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.perfectGames || 0) >= 1
    },
    UNTOUCHABLE_5: {
        id: 'untouchable_5',
        name: 'Untouchable',
        description: 'Win 5 battles without taking damage',
        icon: '✨',
        category: ACHIEVEMENT_CATEGORIES.PERFECTION,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => (stats.perfectGames || 0) >= 5
    },
    PERFECTION_10: {
        id: 'perfection_10',
        name: 'Perfection Incarnate',
        description: 'Win 10 perfect battles',
        icon: '🌟',
        category: ACHIEVEMENT_CATEGORIES.PERFECTION,
        tier: ACHIEVEMENT_TIERS.LEGENDARY,
        check: (stats) => (stats.perfectGames || 0) >= 10
    },

    // STREAK ACHIEVEMENTS
    HOT_STREAK_3: {
        id: 'hot_streak_3',
        name: 'Hot Streak',
        description: 'Win 3 battles in a row',
        icon: '🔥',
        category: ACHIEVEMENT_CATEGORIES.STREAK,
        tier: ACHIEVEMENT_TIERS.COMMON,
        check: (stats) => (stats.maxWinStreak || 0) >= 3
    },
    UNSTOPPABLE_5: {
        id: 'unstoppable_5',
        name: 'Unstoppable',
        description: 'Win 5 battles in a row',
        icon: '🌪️',
        category: ACHIEVEMENT_CATEGORIES.STREAK,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.maxWinStreak || 0) >= 5
    },
    LEGENDARY_STREAK_10: {
        id: 'legendary_streak_10',
        name: 'Legendary Streak',
        description: 'Win 10 battles in a row',
        icon: '⚡',
        category: ACHIEVEMENT_CATEGORIES.STREAK,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => (stats.maxWinStreak || 0) >= 10
    },

    // CLASS MASTERY ACHIEVEMENTS
    WARRIOR_MASTER: {
        id: 'warrior_master',
        name: 'Warrior Master',
        description: 'Win 10 battles as a Warrior',
        icon: '⚔️',
        category: ACHIEVEMENT_CATEGORIES.CLASS,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.classWins?.Warrior || 0) >= 10
    },
    MAGE_MASTER: {
        id: 'mage_master',
        name: 'Mage Master',
        description: 'Win 10 battles as a Mage',
        icon: '🧙',
        category: ACHIEVEMENT_CATEGORIES.CLASS,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.classWins?.Mage || 0) >= 10
    },
    ROGUE_MASTER: {
        id: 'rogue_master',
        name: 'Rogue Master',
        description: 'Win 10 battles as a Rogue',
        icon: '🗡️',
        category: ACHIEVEMENT_CATEGORIES.CLASS,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.classWins?.Rogue || 0) >= 10
    },
    JACK_OF_ALL: {
        id: 'jack_of_all',
        name: 'Jack of All Trades',
        description: 'Win 5 battles with each class',
        icon: '🎭',
        category: ACHIEVEMENT_CATEGORIES.CLASS,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => {
            const cw = stats.classWins || {};
            return (cw.Warrior || 0) >= 5 && (cw.Mage || 0) >= 5 && (cw.Rogue || 0) >= 5;
        }
    },

    // ECONOMY ACHIEVEMENTS
    FIRST_PURCHASE: {
        id: 'first_purchase',
        name: 'First Purchase',
        description: 'Buy your first item',
        icon: '💰',
        category: ACHIEVEMENT_CATEGORIES.ECONOMY,
        tier: ACHIEVEMENT_TIERS.COMMON,
        check: (stats) => (stats.inventory?.length || 0) >= 1
    },
    SHOPAHOLIC: {
        id: 'shopaholic',
        name: 'Shopaholic',
        description: 'Spend 500 coins',
        icon: '🛒',
        category: ACHIEVEMENT_CATEGORIES.ECONOMY,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.coinsSpent || 0) >= 500
    },
    BIG_SPENDER: {
        id: 'big_spender',
        name: 'Big Spender',
        description: 'Spend 1000 coins',
        icon: '💎',
        category: ACHIEVEMENT_CATEGORIES.ECONOMY,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => (stats.coinsSpent || 0) >= 1000
    },
    WEALTH_HOARDER: {
        id: 'wealth_hoarder',
        name: 'Wealth Hoarder',
        description: 'Accumulate 1000 coins',
        icon: '💸',
        category: ACHIEVEMENT_CATEGORIES.ECONOMY,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => stats.coins >= 1000
    },
    FORTUNE: {
        id: 'fortune',
        name: 'Fortune',
        description: 'Accumulate 5000 coins',
        icon: '🏦',
        category: ACHIEVEMENT_CATEGORIES.ECONOMY,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => stats.coins >= 5000
    },

    // PROGRESSION ACHIEVEMENTS
    RISING_STAR: {
        id: 'rising_star',
        name: 'Rising Star',
        description: 'Reach level 5',
        icon: '📈',
        category: ACHIEVEMENT_CATEGORIES.PROGRESSION,
        tier: ACHIEVEMENT_TIERS.COMMON,
        check: (stats) => stats.level >= 5
    },
    ELITE_GUARDIAN: {
        id: 'elite_guardian',
        name: 'Elite Guardian',
        description: 'Reach level 10',
        icon: '🌟',
        category: ACHIEVEMENT_CATEGORIES.PROGRESSION,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => stats.level >= 10
    },
    LEGENDARY_GUARDIAN: {
        id: 'legendary_guardian',
        name: 'Legendary Guardian',
        description: 'Reach level 20',
        icon: '👑',
        category: ACHIEVEMENT_CATEGORIES.PROGRESSION,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => stats.level >= 20
    },
    BRONZE_RANK: {
        id: 'bronze_rank',
        name: 'Bronze Rank',
        description: 'Reach 800 rating',
        icon: '🏅',
        category: ACHIEVEMENT_CATEGORIES.PROGRESSION,
        tier: ACHIEVEMENT_TIERS.COMMON,
        check: (stats) => stats.rating >= 800
    },
    SILVER_RANK: {
        id: 'silver_rank',
        name: 'Silver Rank',
        description: 'Reach 1000 rating',
        icon: '🥈',
        category: ACHIEVEMENT_CATEGORIES.PROGRESSION,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => stats.rating >= 1000
    },
    GOLD_RANK: {
        id: 'gold_rank',
        name: 'Gold Rank',
        description: 'Reach 1200 rating',
        icon: '🥇',
        category: ACHIEVEMENT_CATEGORIES.PROGRESSION,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => stats.rating >= 1200
    },
    DIAMOND_RANK: {
        id: 'diamond_rank',
        name: 'Diamond Rank',
        description: 'Reach 1500 rating',
        icon: '💎',
        category: ACHIEVEMENT_CATEGORIES.PROGRESSION,
        tier: ACHIEVEMENT_TIERS.LEGENDARY,
        check: (stats) => stats.rating >= 1500
    },

    // CUSTOMIZATION ACHIEVEMENTS
    STYLE_ICON: {
        id: 'style_icon',
        name: 'Style Icon',
        description: 'Purchase your first premium avatar',
        icon: '🎨',
        category: ACHIEVEMENT_CATEGORIES.CUSTOMIZATION,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.ownedAvatars?.length || 0) >= 1
    },
    POWER_UP: {
        id: 'power_up',
        name: 'Power Up',
        description: 'Upgrade any stat to level 5',
        icon: '💪',
        category: ACHIEVEMENT_CATEGORIES.CUSTOMIZATION,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => {
            const su = stats.statUpgrades || {};
            return Object.values(su).some(level => level >= 5);
        }
    },
    ULTIMATE_GUARDIAN: {
        id: 'ultimate_guardian',
        name: 'Ultimate Guardian',
        description: 'Upgrade all stats to level 10',
        icon: '🔱',
        category: ACHIEVEMENT_CATEGORIES.CUSTOMIZATION,
        tier: ACHIEVEMENT_TIERS.LEGENDARY,
        check: (stats) => {
            const su = stats.statUpgrades || {};
            return (su.hp || 0) >= 10 && (su.attack || 0) >= 10 &&
                (su.defense || 0) >= 10 && (su.speed || 0) >= 10;
        }
    },

    // SOCIAL ACHIEVEMENTS
    CHALLENGER: {
        id: 'challenger',
        name: 'Challenger',
        description: 'Send 5 battle challenges',
        icon: '🤝',
        category: ACHIEVEMENT_CATEGORIES.SOCIAL,
        tier: ACHIEVEMENT_TIERS.COMMON,
        check: (stats) => (stats.challengesSent || 0) >= 5
    },
    DUELIST: {
        id: 'duelist',
        name: 'Duelist',
        description: 'Accept 10 battle challenges',
        icon: '🎯',
        category: ACHIEVEMENT_CATEGORIES.SOCIAL,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.challengesAccepted || 0) >= 10
    },
    POPULAR: {
        id: 'popular',
        name: 'Popular',
        description: 'Receive 20 battle challenges',
        icon: '👥',
        category: ACHIEVEMENT_CATEGORIES.SOCIAL,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => (stats.challengesReceived || 0) >= 20
    },

    // PRACTICE ACHIEVEMENTS
    TRAINEE: {
        id: 'trainee',
        name: 'Trainee',
        description: 'Complete your first practice battle',
        icon: '🎓',
        category: ACHIEVEMENT_CATEGORIES.PRACTICE,
        tier: ACHIEVEMENT_TIERS.COMMON,
        check: (stats) => (stats.practiceWins || 0) >= 1
    },
    STUDENT: {
        id: 'student',
        name: 'Dedicated Student',
        description: 'Win 10 practice battles',
        icon: '📚',
        category: ACHIEVEMENT_CATEGORIES.PRACTICE,
        tier: ACHIEVEMENT_TIERS.RARE,
        check: (stats) => (stats.practiceWins || 0) >= 10
    },
    TRAINING_MASTER: {
        id: 'training_master',
        name: 'Training Master',
        description: 'Beat hard AI 5 times',
        icon: '🏆',
        category: ACHIEVEMENT_CATEGORIES.PRACTICE,
        tier: ACHIEVEMENT_TIERS.EPIC,
        check: (stats) => (stats.hardAIWins || 0) >= 5
    }
};

// Helper to get all achievements as array
export const getAllAchievements = () => Object.values(ACHIEVEMENTS);

// Helper to get achievements by category
export const getAchievementsByCategory = (category) =>
    getAllAchievements().filter(a => a.category === category);

// Helper to get achievements by tier
export const getAchievementsByTier = (tier) =>
    getAllAchievements().filter(a => a.tier === tier);

// Calculate progress for incremental achievements
export const getAchievementProgress = (achievement, stats) => {
    // Extract target number from achievement check
    const achievementTargets = {
        first_blood: { current: stats.wins, target: 1 },
        warrior_5: { current: stats.wins, target: 5 },
        veteran_10: { current: stats.wins, target: 10 },
        champion_25: { current: stats.wins, target: 25 },
        legend_50: { current: stats.wins, target: 50 },
        immortal_100: { current: stats.wins, target: 100 },
        flawless_1: { current: stats.perfectGames || 0, target: 1 },
        untouchable_5: { current: stats.perfectGames || 0, target: 5 },
        perfection_10: { current: stats.perfectGames || 0, target: 10 },
        hot_streak_3: { current: stats.maxWinStreak || 0, target: 3 },
        unstoppable_5: { current: stats.maxWinStreak || 0, target: 5 },
        legendary_streak_10: { current: stats.maxWinStreak || 0, target: 10 },
        warrior_master: { current: stats.classWins?.Warrior || 0, target: 10 },
        mage_master: { current: stats.classWins?.Mage || 0, target: 10 },
        rogue_master: { current: stats.classWins?.Rogue || 0, target: 10 },
        shopaholic: { current: stats.coinsSpent || 0, target: 500 },
        big_spender: { current: stats.coinsSpent || 0, target: 1000 },
        wealth_hoarder: { current: stats.coins, target: 1000 },
        fortune: { current: stats.coins, target: 5000 },
        rising_star: { current: stats.level, target: 5 },
        elite_guardian: { current: stats.level, target: 10 },
        legendary_guardian: { current: stats.level, target: 20 },
        bronze_rank: { current: stats.rating, target: 800 },
        silver_rank: { current: stats.rating, target: 1000 },
        gold_rank: { current: stats.rating, target: 1200 },
        diamond_rank: { current: stats.rating, target: 1500 },
        challenger: { current: stats.challengesSent || 0, target: 5 },
        duelist: { current: stats.challengesAccepted || 0, target: 10 },
        popular: { current: stats.challengesReceived || 0, target: 20 },
        trainee: { current: stats.practiceWins || 0, target: 1 },
        student: { current: stats.practiceWins || 0, target: 10 },
        training_master: { current: stats.hardAIWins || 0, target: 5 }
    };

    const progress = achievementTargets[achievement.id];
    if (!progress) return null;

    return {
        current: Math.min(progress.current, progress.target),
        target: progress.target,
        percentage: Math.min(100, (progress.current / progress.target) * 100)
    };
};
