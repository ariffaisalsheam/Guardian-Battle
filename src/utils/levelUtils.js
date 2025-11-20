
export const XP_TABLE = {
    1: 0,
    2: 100,
    3: 250,
    4: 450,
    5: 700,
    6: 1000,
    7: 1350,
    8: 1750,
    9: 2200,
    10: 2700,
    // Formula approximation for higher levels: 100 * (Level^1.8)
};

export const RANKS = [
    {
        name: 'ROOKIE',
        minLevel: 1,
        color: 'text-gray-400',
        border: 'border-gray-400',
        bg: 'bg-gray-400/10',
        icon: '🔰',
        benefits: [
            'Base XP gain',
            'Standard coin rewards',
            'Access to basic marketplace'
        ]
    },
    {
        name: 'SCOUT',
        minLevel: 10,
        color: 'text-green-400',
        border: 'border-green-400',
        bg: 'bg-green-400/10',
        icon: '🔭',
        benefits: [
            '+10% XP from battles',
            '+5% coin rewards',
            'Unlock special avatars'
        ]
    },
    {
        name: 'VETERAN',
        minLevel: 20,
        color: 'text-blue-400',
        border: 'border-blue-400',
        bg: 'bg-blue-400/10',
        icon: '🎖️',
        benefits: [
            '+20% XP from battles',
            '+10% coin rewards',
            'Unlock premium abilities',
            'Daily bonus multiplier x1.5'
        ]
    },
    {
        name: 'ELITE',
        minLevel: 30,
        color: 'text-purple-400',
        border: 'border-purple-400',
        bg: 'bg-purple-400/10',
        icon: '⚔️',
        benefits: [
            '+30% XP from battles',
            '+15% coin rewards',
            'Exclusive elite abilities',
            'Daily bonus multiplier x2',
            'Priority matchmaking'
        ]
    },
    {
        name: 'GUARDIAN',
        minLevel: 40,
        color: 'text-neon-cyan',
        border: 'border-neon-cyan',
        bg: 'bg-neon-cyan/10',
        icon: '🛡️',
        benefits: [
            '+50% XP from battles',
            '+25% coin rewards',
            'Legendary abilities unlocked',
            'Daily bonus multiplier x3',
            'Guardian exclusive items',
            'Custom profile effects'
        ]
    },
    {
        name: 'LEGEND',
        minLevel: 50,
        color: 'text-neon-yellow',
        border: 'border-neon-yellow',
        bg: 'bg-neon-yellow/10',
        icon: '👑',
        benefits: [
            '+100% XP from battles',
            '+50% coin rewards',
            'All abilities unlocked',
            'Daily bonus multiplier x5',
            'Legendary exclusive items',
            'Premium profile effects',
            'Hall of Legends recognition'
        ]
    }
];

export const getXPForLevel = (level) => {
    if (level <= 1) return 0;
    if (XP_TABLE[level]) return XP_TABLE[level];
    return Math.floor(100 * Math.pow(level, 1.8));
};

export const calculateLevel = (xp) => {
    let level = 1;
    while (getXPForLevel(level + 1) <= xp) {
        level++;
    }
    return level;
};

export const calculateRank = (level) => {
    for (let i = RANKS.length - 1; i >= 0; i--) {
        if (level >= RANKS[i].minLevel) {
            return RANKS[i];
        }
    }
    return RANKS[0];
};

export const getNextLevelProgress = (currentXp, currentLevel) => {
    const currentLevelXp = getXPForLevel(currentLevel);
    const nextLevelXp = getXPForLevel(currentLevel + 1);
    const xpNeeded = nextLevelXp - currentLevelXp;
    const xpProgress = currentXp - currentLevelXp;

    return {
        currentLevelXp,
        nextLevelXp,
        xpNeeded,
        xpProgress,
        percent: Math.min(100, Math.max(0, (xpProgress / xpNeeded) * 100))
    };
};
