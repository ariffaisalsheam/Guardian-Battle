import { getRatingTier } from './ratingUtils';
import { calculateRank } from './levelUtils';

/**
 * Base reward values
 */
const BASE_WIN_COINS = 100;
const BASE_LOSS_COINS = -50;
const BASE_WIN_XP = 50;
const BASE_LOSS_XP = 10;
const PERFECT_GAME_XP_BONUS = 25;

/**
 * Get the coin bonus multiplier based on rating tier
 */
export const getCoinBonusMultiplier = (rating) => {
    const tier = getRatingTier(rating);

    switch (tier.name) {
        case 'BRONZE':
            return 1.0; // No bonus
        case 'SILVER':
            return 1.05; // +5%
        case 'GOLD':
            return 1.10; // +10%
        case 'PLATINUM':
            return 1.15; // +15%
        case 'DIAMOND':
            return 1.25; // +25%
        case 'LEGEND':
            return 1.50; // +50%
        default:
            return 1.0;
    }
};

/**
 * Get the XP bonus multiplier based on player level/rank
 */
export const getXPBonusMultiplier = (level) => {
    const rank = calculateRank(level);

    switch (rank.name) {
        case 'ROOKIE':
            return 1.0; // No bonus
        case 'SCOUT':
            return 1.10; // +10%
        case 'VETERAN':
            return 1.20; // +20%
        case 'ELITE':
            return 1.30; // +30%
        case 'GUARDIAN':
            return 1.50; // +50%
        case 'LEGEND':
            return 2.0; // +100%
        default:
            return 1.0;
    }
};

/**
 * Calculate coin reward for a battle
 */
export const calculateCoinReward = (isWin, playerRating = 1000) => {
    const baseReward = isWin ? BASE_WIN_COINS : BASE_LOSS_COINS;

    if (isWin) {
        const multiplier = getCoinBonusMultiplier(playerRating);
        return Math.floor(baseReward * multiplier);
    }

    return baseReward; // No multiplier on losses
};

/**
 * Calculate XP reward for a battle
 */
export const calculateXPReward = (isWin, playerLevel = 1, perfectGame = false) => {
    const baseXP = isWin ? BASE_WIN_XP : BASE_LOSS_XP;

    if (isWin) {
        const multiplier = getXPBonusMultiplier(playerLevel);
        let xp = Math.floor(baseXP * multiplier);

        if (perfectGame) {
            xp += PERFECT_GAME_XP_BONUS;
        }

        return xp;
    }

    return baseXP; // No multiplier on losses
};

/**
 * Get complete battle reward preview showing both win/loss scenarios
 */
export const getBattleRewardPreview = (playerRating = 1000, opponentRating = 1000, playerLevel = 1) => {
    const winCoins = calculateCoinReward(true, playerRating);
    const lossCoins = calculateCoinReward(false, playerRating);
    const winXP = calculateXPReward(true, playerLevel, false);
    const lossXP = calculateXPReward(false, playerLevel, false);

    // Get tier and rank info for display
    const tier = getRatingTier(playerRating);
    const rank = calculateRank(playerLevel);
    const coinBonus = getCoinBonusMultiplier(playerRating);
    const xpBonus = getXPBonusMultiplier(playerLevel);

    return {
        win: {
            coins: winCoins,
            xp: winXP,
            perfectGameXP: winXP + PERFECT_GAME_XP_BONUS
        },
        loss: {
            coins: lossCoins,
            xp: lossXP
        },
        bonuses: {
            tier: tier.name,
            rank: rank.name,
            coinMultiplier: coinBonus,
            xpMultiplier: xpBonus,
            hasCoinBonus: coinBonus > 1.0,
            hasXPBonus: xpBonus > 1.0
        }
    };
};

/**
 * Format coin value with + or - prefix
 */
export const formatCoinValue = (coins) => {
    return coins > 0 ? `+${coins}` : `${coins}`;
};

/**
 * Format XP value with + prefix
 */
export const formatXPValue = (xp) => {
    return `+${xp}`;
};
