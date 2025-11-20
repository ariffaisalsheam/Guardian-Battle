import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { getPlayerStats } from '../services/profileService';
import { getPlayerAchievements } from '../services/achievementService';
import { calculateLevel, calculateRank } from '../utils/levelUtils';
import { GUARDIAN_CLASSES, CLASS_CONFIG } from '../config/guardianClasses';
import UserAvatar from './UserAvatar';
import RankBadge from './RankBadge';

export default function ProfileModal({ isOpen, onClose, userId }) {
    const [stats, setStats] = useState(null);
    const [achievements, setAchievements] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (isOpen && userId) {
            setLoading(true);
            Promise.all([
                getPlayerStats(userId),
                getPlayerAchievements(userId)
            ]).then(([playerStats, playerAchievements]) => {
                setStats(playerStats);
                setAchievements(playerAchievements);
            }).catch(console.error)
                .finally(() => setLoading(false));
        } else {
            setStats(null);
            setAchievements([]);
        }
    }, [isOpen, userId]);

    if (!isOpen) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="OPERATIVE PROFILE" type="info">
            {loading ? (
                <div className="flex flex-col items-center justify-center py-12">
                    <div className="w-12 h-12 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin mb-4"></div>
                    <div className="text-neon-cyan font-orbitron animate-pulse tracking-widest">LOADING DATA...</div>
                </div>
            ) : stats ? (
                <div className="space-y-6">
                    {/* Header Section */}
                    <div className="flex flex-col items-center">
                        <div className="relative mb-4">
                            <div className="absolute inset-0 bg-neon-cyan/20 blur-xl rounded-full"></div>
                            <UserAvatar
                                username={stats.username}
                                avatarStyle={stats.avatarStyle}
                                size="xl"
                                className="border-4 border-neon-cyan relative z-10"
                            />
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 z-20">
                                <RankBadge rank={calculateRank(calculateLevel(stats.xp || 0))} size="md" />
                            </div>
                        </div>

                        <div className="text-center mt-2">
                            <h2 className="text-2xl font-black font-orbitron text-white">{stats.username}</h2>
                            <div className="text-neon-cyan font-bold text-sm tracking-widest uppercase">
                                Level {calculateLevel(stats.xp || 0)} • {stats.guardianClass}
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="bg-black/40 border border-gray-800 p-3 rounded text-center">
                            <div className="text-xs text-gray-500 uppercase mb-1">Wins</div>
                            <div className="text-xl font-mono text-green-400">{stats.wins || 0}</div>
                        </div>
                        <div className="bg-black/40 border border-gray-800 p-3 rounded text-center">
                            <div className="text-xs text-gray-500 uppercase mb-1">Losses</div>
                            <div className="text-xl font-mono text-red-400">{stats.losses || 0}</div>
                        </div>
                        <div className="bg-black/40 border border-gray-800 p-3 rounded text-center">
                            <div className="text-xs text-gray-500 uppercase mb-1">Win Rate</div>
                            <div className="text-xl font-mono text-neon-cyan">
                                {stats.wins + stats.losses > 0
                                    ? ((stats.wins / (stats.wins + stats.losses)) * 100).toFixed(1)
                                    : 0}%
                            </div>
                        </div>
                        <div className="bg-black/40 border border-gray-800 p-3 rounded text-center">
                            <div className="text-xs text-gray-500 uppercase mb-1">Rating</div>
                            <div className="text-xl font-mono text-neon-yellow">{stats.rating || 1000}</div>
                        </div>
                    </div>

                    {/* Class Info */}
                    <div className="bg-gray-900/30 border border-gray-800 p-4 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-400 text-xs uppercase">Guardian Class</span>
                            <span className="text-neon-magenta font-bold font-orbitron">{stats.guardianClass}</span>
                        </div>
                        <p className="text-sm text-gray-300 italic">
                            "{CLASS_CONFIG[stats.guardianClass]?.description}"
                        </p>
                        <div className="mt-3 pt-3 border-t border-gray-800">
                            <div className="text-xs text-neon-cyan font-bold uppercase mb-1">
                                Ability: {CLASS_CONFIG[stats.guardianClass]?.specialAbility.name}
                            </div>
                            <div className="text-xs text-gray-500">
                                {CLASS_CONFIG[stats.guardianClass]?.specialAbility.description}
                            </div>
                        </div>
                    </div>

                    {/* Achievements Preview */}
                    <div>
                        <h3 className="text-sm font-bold text-white font-orbitron mb-3 uppercase tracking-wider">
                            Recent Achievements
                        </h3>
                        {achievements.length > 0 ? (
                            <div className="grid grid-cols-3 gap-2">
                                {achievements.slice(0, 3).map(ach => (
                                    <div key={ach.id} className="bg-neon-magenta/5 border border-neon-magenta/20 p-2 rounded text-center">
                                        <div className="text-2xl mb-1">{ach.icon}</div>
                                        <div className="text-[10px] text-gray-300 truncate">{ach.name}</div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center text-gray-500 text-sm py-4 border border-dashed border-gray-800 rounded">
                                No achievements yet
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="text-center text-red-500 py-8">
                    Failed to load profile data.
                </div>
            )}
        </Modal>
    );
}
