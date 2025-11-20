import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getPlayerAchievementProgress } from '../services/achievementService';
import { ACHIEVEMENT_CATEGORIES } from '../utils/achievementsConfig';
import AchievementCard from '../components/AchievementCard';

export default function Achievements() {
    const { currentUser } = useAuth();
    const [achievements, setAchievements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedFilter, setSelectedFilter] = useState('All'); // All, Unlocked, Locked

    useEffect(() => {
        if (currentUser) {
            loadAchievements();
        }
    }, [currentUser]);

    const loadAchievements = async () => {
        try {
            setLoading(true);
            const data = await getPlayerAchievementProgress(currentUser.uid);
            setAchievements(data);
        } catch (error) {
            console.error('Error loading achievements:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredAchievements = achievements.filter(achievement => {
        // Category filter
        if (selectedCategory !== 'All' && achievement.category !== selectedCategory) {
            return false;
        }
        // Status filter
        if (selectedFilter === 'Unlocked' && !achievement.unlocked) return false;
        if (selectedFilter === 'Locked' && achievement.unlocked) return false;
        return true;
    });

    const stats = {
        total: achievements.length,
        unlocked: achievements.filter(a => a.unlocked).length,
        locked: achievements.filter(a => !a.unlocked).length,
        percentage: achievements.length > 0
            ? ((achievements.filter(a => a.unlocked).length / achievements.length) * 100).toFixed(1)
            : 0
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-dark flex items-center justify-center">
                <div className="text-neon-cyan text-2xl font-orbitron">Loading achievements...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-dark text-white font-rajdhani pb-20 md:pb-8 relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none"></div>

            <div className="relative z-10 max-w-7xl mx-auto p-4 md:p-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl md:text-5xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-magenta mb-4">
                        ACHIEVEMENTS
                    </h1>

                    {/* Stats Overview */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                        <div className="cyber-card p-4 text-center">
                            <div className="text-3xl font-black font-orbitron text-neon-cyan">{stats.unlocked}</div>
                            <div className="text-xs text-gray-400 uppercase">Unlocked</div>
                        </div>
                        <div className="cyber-card p-4 text-center">
                            <div className="text-3xl font-black font-orbitron text-gray-500">{stats.locked}</div>
                            <div className="text-xs text-gray-400 uppercase">Locked</div>
                        </div>
                        <div className="cyber-card p-4 text-center">
                            <div className="text-3xl font-black font-orbitron text-white">{stats.total}</div>
                            <div className="text-xs text-gray-400 uppercase">Total</div>
                        </div>
                        <div className="cyber-card p-4 text-center">
                            <div className="text-3xl font-black font-orbitron text-neon-magenta">{stats.percentage}%</div>
                            <div className="text-xs text-gray-400 uppercase">Completion</div>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-col md:flex-row gap-4">
                        {/* Category Filter */}
                        <div className="flex-1">
                            <div className="text-xs text-gray-400 uppercase mb-2">Category</div>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => setSelectedCategory('All')}
                                    className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${selectedCategory === 'All'
                                            ? 'bg-neon-cyan text-black'
                                            : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                        }`}
                                >
                                    All
                                </button>
                                {Object.values(ACHIEVEMENT_CATEGORIES).map(category => (
                                    <button
                                        key={category}
                                        onClick={() => setSelectedCategory(category)}
                                        className={`px-3 py-1.5 rounded text-xs font-bold transition-all ${selectedCategory === category
                                                ? 'bg-neon-cyan text-black'
                                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                            }`}
                                    >
                                        {category}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Status Filter */}
                        <div>
                            <div className="text-xs text-gray-400 uppercase mb-2">Status</div>
                            <div className="flex gap-2">
                                {['All', 'Unlocked', 'Locked'].map(filter => (
                                    <button
                                        key={filter}
                                        onClick={() => setSelectedFilter(filter)}
                                        className={`px-4 py-1.5 rounded text-xs font-bold transition-all ${selectedFilter === filter
                                                ? 'bg-neon-magenta text-black'
                                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                                            }`}
                                    >
                                        {filter}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Achievements Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredAchievements.map(achievement => (
                        <AchievementCard
                            key={achievement.id}
                            achievement={achievement}
                            unlocked={achievement.unlocked}
                            progress={achievement.progress}
                        />
                    ))}
                </div>

                {filteredAchievements.length === 0 && (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-4">🏆</div>
                        <div className="text-xl text-gray-400">No achievements found with current filters</div>
                    </div>
                )}
            </div>
        </div>
    );
}
