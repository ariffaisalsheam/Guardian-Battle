import React from 'react';
import { calculateRatingChange } from '../utils/ratingUtils';

export default function BattleRewardsPreview({
    rewardPreview,
    playerRating,
    opponentRating,
    onStart,
    onCancel,
    isMultiplayer = false
}) {
    const winRatingChange = isMultiplayer ? calculateRatingChange(playerRating, opponentRating, true) : 0;
    const lossRatingChange = isMultiplayer ? calculateRatingChange(playerRating, opponentRating, false) : 0;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md animate-fade-in p-2 sm:p-4">
            <div className="w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] flex flex-col border border-neon-cyan bg-black relative overflow-hidden shadow-[0_0_50px_rgba(0,243,255,0.3)]">
                {/* Header - Fixed */}
                <div className="flex-shrink-0">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent"></div>

                    <div className="p-4 sm:p-6 md:p-8 pb-3 sm:pb-4">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-orbitron text-center mb-1 sm:mb-2 text-neon-cyan leading-tight">
                            BATTLE REWARDS
                        </h2>

                        <p className="text-center text-gray-400 font-mono text-xs sm:text-sm">
                            MISSION PARAMETERS // POTENTIAL OUTCOMES
                        </p>
                    </div>
                </div>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-4 sm:px-6 md:px-8 scrollbar-thin scrollbar-thumb-neon-cyan scrollbar-track-gray-900">
                    {/* Bonuses Info */}
                    {(rewardPreview.bonuses.hasCoinBonus || rewardPreview.bonuses.hasXPBonus) && (
                        <div className="mb-4 sm:mb-6 p-3 sm:p-4 border border-yellow-500/30 bg-yellow-500/5 rounded">
                            <div className="text-xs text-yellow-400 font-bold uppercase tracking-widest mb-2">Active Bonuses</div>
                            <div className="flex flex-wrap gap-2 sm:gap-3 text-xs font-mono">
                                {rewardPreview.bonuses.hasCoinBonus && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-400">Coin Bonus:</span>
                                        <span className="text-neon-cyan font-bold">
                                            {rewardPreview.bonuses.tier} +{((rewardPreview.bonuses.coinMultiplier - 1) * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                )}
                                {rewardPreview.bonuses.hasXPBonus && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-400">XP Bonus:</span>
                                        <span className="text-neon-cyan font-bold">
                                            {rewardPreview.bonuses.rank} +{((rewardPreview.bonuses.xpMultiplier - 1) * 100).toFixed(0)}%
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Rewards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                        {/* Victory Scenario */}
                        <div className="border border-green-500/50 bg-green-900/10 p-3 sm:p-4 rounded">
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <h3 className="text-lg sm:text-xl font-bold font-orbitron text-green-400">VICTORY</h3>
                                <span className="text-xl sm:text-2xl">🏆</span>
                            </div>

                            <div className="space-y-2 sm:space-y-3">
                                {/* Coins */}
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400 text-xs sm:text-sm">Coins</span>
                                    <span className="text-green-400 font-bold font-mono text-lg sm:text-xl">
                                        +{rewardPreview.win.coins}
                                    </span>
                                </div>

                                {/* XP */}
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400 text-xs sm:text-sm">Experience</span>
                                    <span className="text-green-400 font-bold font-mono text-lg sm:text-xl">
                                        +{rewardPreview.win.xp} XP
                                    </span>
                                </div>

                                {/* Perfect Game Bonus */}
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-gray-500">Perfect Game Bonus</span>
                                    <span className="text-yellow-400 font-mono">
                                        +{rewardPreview.win.perfectGameXP - rewardPreview.win.xp} XP
                                    </span>
                                </div>

                                {/* Rating Change (Multiplayer only) */}
                                {isMultiplayer && (
                                    <div className="flex justify-between items-center pt-2 border-t border-green-900/50">
                                        <span className="text-gray-400 text-xs sm:text-sm">Rating Change</span>
                                        <span className={`font-bold font-mono text-base sm:text-lg ${winRatingChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            {winRatingChange >= 0 ? '+' : ''}{winRatingChange}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Defeat Scenario */}
                        <div className="border border-red-500/50 bg-red-900/10 p-3 sm:p-4 rounded">
                            <div className="flex items-center justify-between mb-3 sm:mb-4">
                                <h3 className="text-lg sm:text-xl font-bold font-orbitron text-red-400">DEFEAT</h3>
                                <span className="text-xl sm:text-2xl">💀</span>
                            </div>

                            <div className="space-y-2 sm:space-y-3">
                                {/* Coins */}
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400 text-xs sm:text-sm">Coins</span>
                                    <span className="text-red-400 font-bold font-mono text-lg sm:text-xl">
                                        {rewardPreview.loss.coins}
                                    </span>
                                </div>

                                {/* XP */}
                                <div className="flex justify-between items-center">
                                    <span className="text-gray-400 text-xs sm:text-sm">Experience</span>
                                    <span className="text-orange-400 font-bold font-mono text-lg sm:text-xl">
                                        +{rewardPreview.loss.xp} XP
                                    </span>
                                </div>

                                {/* Placeholder for alignment */}
                                <div className="flex justify-between items-center text-xs opacity-0">
                                    <span>Placeholder</span>
                                    <span>-</span>
                                </div>

                                {/* Rating Change (Multiplayer only) */}
                                {isMultiplayer && (
                                    <div className="flex justify-between items-center pt-2 border-t border-red-900/50">
                                        <span className="text-gray-400 text-xs sm:text-sm">Rating Change</span>
                                        <span className={`font-bold font-mono text-base sm:text-lg ${lossRatingChange >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            {lossRatingChange >= 0 ? '+' : ''}{lossRatingChange}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Info Notice */}
                    <div className="mb-4 sm:mb-6 p-2 sm:p-3 bg-gray-900/50 border border-gray-800 rounded text-center">
                        <p className="text-xs text-gray-500 font-mono">
                            {isMultiplayer
                                ? 'MULTIPLAYER BATTLE // RATING CHANGES APPLY'
                                : 'PRACTICE MODE // NO RATING CHANGES'
                            }
                        </p>
                    </div>
                </div>

                {/* Action Buttons - Fixed at bottom */}
                <div className="flex-shrink-0 p-4 sm:p-6 md:p-8 pt-3 sm:pt-4 border-t border-gray-800">
                    <div className="grid grid-cols-2 gap-2 sm:gap-3">
                        {onCancel && (
                            <button
                                onClick={onCancel}
                                className="py-3 sm:py-4 bg-gray-800 text-gray-300 font-bold font-orbitron tracking-widest hover:bg-gray-700 transition-all text-sm sm:text-base md:text-lg border border-gray-700 touch-target"
                            >
                                CANCEL
                            </button>
                        )}
                        <button
                            onClick={onStart}
                            className={`py-3 sm:py-4 bg-neon-cyan text-black font-bold font-orbitron tracking-widest hover:bg-white transition-all text-sm sm:text-base md:text-lg relative overflow-hidden group touch-target ${!onCancel ? 'col-span-2' : ''}`}
                        >
                            <span className="relative z-10">START BATTLE</span>
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
