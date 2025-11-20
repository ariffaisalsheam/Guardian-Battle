import React from 'react';
import Modal from './Modal';
import { RATING_TIERS, getRatingProgress, getNextTier } from '../utils/ratingUtils';

export default function RatingDetailsModal({ isOpen, onClose, stats }) {
    if (!stats) return null;

    const currentRating = stats.rating || 1000;
    const progress = getRatingProgress(currentRating);
    const nextTier = getNextTier(currentRating);
    const highestRating = stats.highestRating || currentRating;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="RATING DETAILS">
            <div className="p-4 space-y-8">

                {/* Current Tier Display */}
                <div className="flex flex-col items-center animate-fadeIn">
                    <div className="relative">
                        <div className={`absolute inset-0 ${progress.tier.color} blur-xl opacity-20 rounded-full`}></div>
                        <div className={`relative w-32 h-32 rounded-full border-4 ${progress.tier.border} ${progress.tier.bg} flex items-center justify-center ${progress.tier.shadow}`}>
                            <span className="text-6xl">{progress.tier.icon}</span>
                        </div>
                    </div>
                    <div className="mt-4 text-center">
                        <div className="text-4xl font-black font-orbitron text-white">{currentRating}</div>
                        <div className={`text-xl font-bold tracking-[0.2em] ${progress.tier.color} mt-1`}>{progress.tier.name}</div>
                        {highestRating > currentRating && (
                            <div className="text-xs text-gray-500 mt-1">Peak: {highestRating}</div>
                        )}
                    </div>
                </div>

                {/* Progress Bar (if not max tier) */}
                {nextTier && (
                    <div className="bg-black/40 border border-gray-800 rounded-lg p-6">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-gray-400 text-sm uppercase tracking-wider">Progress to {nextTier.name}</span>
                            <span className="text-white font-mono">{Math.floor(progress.percent)}%</span>
                        </div>
                        <div className="h-3 bg-gray-900 rounded-full overflow-hidden border border-gray-700">
                            <div
                                className={`h-full ${progress.tier.bg.replace('/10', '/40')} border-r-2 ${progress.tier.border} transition-all duration-500`}
                                style={{ width: `${progress.percent}%` }}
                            ></div>
                        </div>
                        <div className="mt-2 text-center text-xs text-gray-500">
                            {nextTier.minRating - currentRating} rating needed for {nextTier.name}
                        </div>
                    </div>
                )}

                {/* Current Tier Benefits */}
                <div className="border-t border-gray-800 pt-6">
                    <div className="text-center mb-4">
                        <span className="text-gray-500 text-sm uppercase tracking-wider">Active Benefits</span>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 rounded-lg p-4">
                        <div className="space-y-2">
                            {progress.tier.benefits.map((benefit, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-sm">
                                    <span className="text-green-400">✓</span>
                                    <span className="text-gray-300">{benefit}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Next Tier Preview */}
                {nextTier ? (
                    <div className="border-t border-gray-800 pt-6">
                        <div className="text-center mb-4">
                            <span className="text-gray-500 text-sm uppercase tracking-wider">Next Tier</span>
                        </div>
                        <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                            <div className="flex items-center gap-4 mb-4">
                                <div className={`w-16 h-16 rounded-full border-2 ${nextTier.border} ${nextTier.bg} flex items-center justify-center`}>
                                    <span className="text-3xl">{nextTier.icon}</span>
                                </div>
                                <div className="flex-1">
                                    <div className={`font-bold font-orbitron ${nextTier.color}`}>{nextTier.name}</div>
                                    <div className="text-xs text-gray-400">Unlocks at {nextTier.minRating} rating</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-bold text-white">+{nextTier.minRating - currentRating}</div>
                                    <div className="text-[10px] text-gray-500 uppercase">To Go</div>
                                </div>
                            </div>
                            <div className="border-t border-gray-800 pt-3 mt-3">
                                <div className="text-xs text-gray-500 uppercase mb-2">Upcoming Benefits:</div>
                                <div className="space-y-1.5">
                                    {nextTier.benefits.map((benefit, idx) => (
                                        <div key={idx} className="flex items-center gap-2 text-sm opacity-60">
                                            <span className="text-gray-600">○</span>
                                            <span className="text-gray-400">{benefit}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="border-t border-gray-800 pt-6">
                        <div className="text-center text-neon-magenta font-orbitron py-4 bg-neon-magenta/5 border border-neon-magenta/30 rounded-lg">
                            👑 MAXIMUM TIER ACHIEVED 👑
                        </div>
                    </div>
                )}

                {/* Stats Summary */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-900/30 p-3 rounded border border-gray-800 text-center">
                        <div className="text-xs text-gray-500 uppercase mb-1">Current</div>
                        <div className="text-xl font-mono text-white">{currentRating}</div>
                    </div>
                    <div className="bg-gray-900/30 p-3 rounded border border-gray-800 text-center">
                        <div className="text-xs text-gray-500 uppercase mb-1">Peak</div>
                        <div className="text-xl font-mono text-neon-cyan">{highestRating}</div>
                    </div>
                    <div className="bg-gray-900/30 p-3 rounded border border-gray-800 text-center">
                        <div className="text-xs text-gray-500 uppercase mb-1">Battles</div>
                        <div className="text-xl font-mono text-white">{stats.totalBattles || 0}</div>
                    </div>
                </div>

                {/* How to Update Rating Guide */}
                <div className="border-t border-gray-800 pt-6">
                    <div className="text-center mb-3">
                        <span className="text-gray-500 text-sm uppercase tracking-wider">💡 How Rating Works</span>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 rounded-lg p-4">
                        <div className="space-y-2 text-sm text-gray-300">
                            <div className="flex items-start gap-2">
                                <span className="text-green-400 mt-0.5">▸</span>
                                <div>
                                    <span className="font-bold text-white">Win Multiplayer:</span> Gain rating (+20 to +40) based on opponent strength
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="text-red-400 mt-0.5">▸</span>
                                <div>
                                    <span className="font-bold text-white">Lose Multiplayer:</span> Lose rating (-20 to -40) based on opponent strength
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="text-blue-400 mt-0.5">▸</span>
                                <div>
                                    <span className="font-bold text-white">Practice Mode:</span> No rating changes - safe training environment
                                </div>
                            </div>
                            <div className="mt-3 pt-3 border-t border-gray-800 text-xs text-gray-500 text-center">
                                Rating uses ELO system - beating stronger opponents earns more points
                            </div>
                        </div>
                    </div>
                </div>

                {/* All Tiers Reference */}
                <div className="border-t border-gray-800 pt-6">
                    <div className="text-center mb-4">
                        <span className="text-gray-500 text-sm uppercase tracking-wider">Rating Tiers</span>
                    </div>
                    <div className="space-y-2">
                        {RATING_TIERS.map((tier, idx) => {
                            const isCurrent = tier.name === progress.tier.name;
                            return (
                                <div
                                    key={idx}
                                    className={`flex items-center justify-between p-2 rounded border ${isCurrent
                                        ? `${tier.border} ${tier.bg} ${tier.shadow}`
                                        : 'border-gray-800 bg-gray-900/20'
                                        }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">{tier.icon}</span>
                                        <div>
                                            <div className={`font-bold font-orbitron text-sm ${isCurrent ? tier.color : 'text-gray-400'}`}>
                                                {tier.name}
                                            </div>
                                            <div className="text-xs text-gray-500">
                                                {tier.minRating} - {tier.maxRating === 9999 ? '∞' : tier.maxRating}
                                            </div>
                                        </div>
                                    </div>
                                    {isCurrent && (
                                        <div className={`text-xs font-bold ${tier.color} uppercase`}>Current</div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

            </div>
        </Modal>
    );
}
