import React from 'react';
import Modal from './Modal';
import RankBadge from './RankBadge';
import LevelProgress from './LevelProgress';
import { RANKS, getXPForLevel } from '../utils/levelUtils';

export default function LevelDetailsModal({ isOpen, onClose, stats, rank, progress }) {
    if (!stats || !rank || !progress) return null;

    const nextRank = RANKS.find(r => r.minLevel > stats.level);
    const levelsToNextRank = nextRank ? nextRank.minLevel - stats.level : 0;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="OPERATIVE STATUS">
            <div className="p-4 space-y-8">

                {/* Current Rank Section */}
                <div className="flex flex-col items-center animate-fadeIn">
                    <div className="relative">
                        <div className={`absolute inset-0 ${rank.color} blur-xl opacity-20 rounded-full`}></div>
                        <RankBadge rank={rank} size="xl" />
                    </div>
                    <div className="mt-4 text-center">
                        <div className="text-4xl font-black font-orbitron text-white">LEVEL {stats.level}</div>
                        <div className={`text-xl font-bold tracking-[0.2em] ${rank.color} mt-1`}>{rank.name}</div>
                    </div>
                </div>

                {/* Progress Section */}
                <div className="bg-black/40 border border-gray-800 rounded-lg p-6">
                    <div className="flex justify-between items-end mb-2">
                        <span className="text-gray-400 text-sm uppercase tracking-wider">Current Progress</span>
                        <span className="text-white font-mono">{Math.floor(progress.percent)}%</span>
                    </div>
                    <LevelProgress progress={progress} rank={rank} size="lg" />
                    <div className="mt-2 text-center text-xs text-gray-500">
                        {progress.xpNeeded - Math.floor(progress.xpProgress)} XP needed for Level {stats.level + 1}
                    </div>
                </div>

                {/* Current Rank Benefits */}
                <div className="border-t border-gray-800 pt-6">
                    <div className="text-center mb-4">
                        <span className="text-gray-500 text-sm uppercase tracking-wider">Active Benefits</span>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 rounded-lg p-4">
                        <div className="space-y-2">
                            {rank.benefits.map((benefit, idx) => (
                                <div key={idx} className="flex items-center gap-2 text-sm">
                                    <span className="text-green-400">✓</span>
                                    <span className="text-gray-300">{benefit}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Next Rank Preview */}
                {nextRank ? (
                    <div className="border-t border-gray-800 pt-6">
                        <div className="text-center mb-4">
                            <span className="text-gray-500 text-sm uppercase tracking-wider">Next Promotion</span>
                        </div>
                        <div className="bg-gray-900/50 p-4 rounded-lg border border-gray-800">
                            <div className="flex items-center gap-4 mb-4">
                                <RankBadge rank={nextRank} size="md" showName={false} />
                                <div className="flex-1">
                                    <div className={`font-bold font-orbitron ${nextRank.color}`}>{nextRank.name}</div>
                                    <div className="text-xs text-gray-400">Unlocks at Level {nextRank.minLevel}</div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-bold text-white">{levelsToNextRank}</div>
                                    <div className="text-[10px] text-gray-500 uppercase">Levels To Go</div>
                                </div>
                            </div>
                            <div className="border-t border-gray-800 pt-3 mt-3">
                                <div className="text-xs text-gray-500 uppercase mb-2">Upcoming Benefits:</div>
                                <div className="space-y-1.5">
                                    {nextRank.benefits.map((benefit, idx) => (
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
                        <div className="text-center text-neon-yellow font-orbitron py-4 bg-neon-yellow/5 border border-neon-yellow/30 rounded-lg">
                            🏆 MAXIMUM RANK ACHIEVED 🏆
                        </div>
                    </div>
                )}

                {/* Stats Summary */}
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-900/30 p-3 rounded border border-gray-800 text-center">
                        <div className="text-xs text-gray-500 uppercase mb-1">Total XP</div>
                        <div className="text-xl font-mono text-white">{stats.xp?.toLocaleString() || 0}</div>
                    </div>
                    <div className="bg-gray-900/30 p-3 rounded border border-gray-800 text-center">
                        <div className="text-xs text-gray-500 uppercase mb-1">Battles</div>
                        <div className="text-xl font-mono text-white">{stats.totalBattles || 0}</div>
                    </div>
                </div>

                {/* How to Level Up Guide */}
                <div className="border-t border-gray-800 pt-6">
                    <div className="text-center mb-3">
                        <span className="text-gray-500 text-sm uppercase tracking-wider">💡 How to Level Up</span>
                    </div>
                    <div className="bg-gray-900/30 border border-gray-800 rounded-lg p-4">
                        <div className="space-y-2 text-sm text-gray-300">
                            <div className="flex items-start gap-2">
                                <span className="text-green-400 mt-0.5">▸</span>
                                <div>
                                    <span className="font-bold text-white">Win Battles:</span> Earn XP from both practice and multiplayer victories
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="text-green-400 mt-0.5">▸</span>
                                <div>
                                    <span className="font-bold text-white">Perfect Games:</span> Bonus XP for winning without taking damage
                                </div>
                            </div>
                            <div className="flex items-start gap-2">
                                <span className="text-green-400 mt-0.5">▸</span>
                                <div>
                                    <span className="font-bold text-white">Ranks:</span> Level up to unlock higher ranks with better benefits
                                </div>
                            </div>
                            <div className="mt-3 pt-3 border-t border-gray-800 text-xs text-gray-500 text-center">
                                Higher ranks unlock at levels 10, 20, 30, 40, and 50
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </Modal>
    );
}
