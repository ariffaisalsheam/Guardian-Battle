import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getPlayerStats, upgradeStat, updateAvatar } from '../services/profileService';
import UserAvatar from '../components/UserAvatar';
import { useToast } from '../context/ToastContext';

export default function Home() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const { success, error: toastError } = useToast();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [upgrading, setUpgrading] = useState(null);
    const [showAvatarSelector, setShowAvatarSelector] = useState(false);

    useEffect(() => {
        if (currentUser) {
            loadStats();
        }
    }, [currentUser]);

    async function loadStats() {
        try {
            const data = await getPlayerStats(currentUser.uid);
            setStats(data);
        } catch (error) {
            console.error("Failed to load stats", error);
        } finally {
            setLoading(false);
        }
    }

    async function handleUpgrade(statName) {
        if (upgrading) return;
        const cost = getUpgradeCost(statName, stats.baseStats[statName]);
        if (stats.coins < cost) return;

        setUpgrading(statName);
        try {
            const result = await upgradeStat(currentUser.uid, statName, cost);
            setStats(prev => ({
                ...prev,
                baseStats: result.newStats,
                coins: result.newCoins
            }));
            success(`UPGRADE SUCCESSFUL: ${statName.toUpperCase()} INCREASED`);
        } catch (error) {
            console.error("Upgrade failed", error);
            toastError("UPGRADE FAILED: INSUFFICIENT CREDITS OR SYSTEM ERROR");
        } finally {
            setUpgrading(null);
        }
    }

    async function handleAvatarChange(avatarId) {
        try {
            await updateAvatar(currentUser.uid, avatarId);
            setStats(prev => ({ ...prev, avatarStyle: avatarId }));
            setShowAvatarSelector(false);
            success("IDENTITY UPDATED SUCCESSFULLY");
        } catch (error) {
            console.error("Failed to update avatar", error);
            toastError("IDENTITY UPDATE FAILED");
        }
    }

    const getUpgradeCost = (statName, currentValue) => {
        // Simple cost scaling
        const baseCost = 100;
        const multiplier = statName === 'hp' ? 0.5 : 2; // HP scales slower in cost per point (since it adds 10)
        return Math.floor(baseCost + (currentValue * multiplier));
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center text-neon-cyan">INITIALIZING LINK...</div>;
    if (!stats) return <div className="min-h-screen flex items-center justify-center text-red-500">CONNECTION ERROR</div>;

    const allAvatars = ['set1', 'set2', 'set3', 'set4', 'set5', 'set6', 'set7', 'set8', ...(stats.ownedAvatars || [])];

    return (
        <div className="min-h-screen bg-bg-dark text-white font-rajdhani p-4 md:p-8 relative overflow-hidden">
            {/* Background Grid */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none"></div>

            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">

                {/* Left Column: Avatar & Identity */}
                <div className="flex flex-col items-center justify-center lg:justify-start gap-6">
                    <div className="relative group">
                        <div className="absolute -inset-1 bg-gradient-to-r from-neon-cyan to-neon-magenta rounded-full blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
                        <div className="relative w-64 h-64 md:w-80 md:h-80 rounded-full bg-black border-4 border-white/10 overflow-hidden">
                            <UserAvatar
                                username={stats.username}
                                avatarStyle={stats.avatarStyle}
                                size="xl"
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <button
                            onClick={() => setShowAvatarSelector(!showAvatarSelector)}
                            className="absolute bottom-4 right-4 bg-bg-dark border border-neon-cyan text-neon-cyan p-2 rounded-full hover:bg-neon-cyan hover:text-black transition-all"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                        </button>
                    </div>

                    <div className="text-center">
                        <h1 className="text-4xl md:text-5xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 uppercase tracking-widest">
                            {stats.username}
                        </h1>
                        <div className="text-neon-cyan font-mono mt-2">LEVEL {stats.level} GUARDIAN</div>
                    </div>

                    {showAvatarSelector && (
                        <div className="w-full max-w-md bg-black/90 border border-white/10 p-4 rounded-lg backdrop-blur-md animate-in fade-in slide-in-from-bottom-4">
                            <h3 className="text-sm font-bold text-gray-400 mb-3 uppercase tracking-wider">Select Avatar</h3>
                            <div className="grid grid-cols-4 gap-2 max-h-40 overflow-y-auto custom-scrollbar">
                                {allAvatars.map(av => (
                                    <button
                                        key={av}
                                        onClick={() => handleAvatarChange(av)}
                                        className={`aspect-square rounded border-2 overflow-hidden transition-all ${stats.avatarStyle === av ? 'border-neon-cyan ring-2 ring-neon-cyan/50' : 'border-white/10 hover:border-white/50'}`}
                                    >
                                        <UserAvatar username={stats.username} avatarStyle={av} size="sm" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Column: Stats & Upgrades */}
                <div className="flex flex-col gap-6">
                    <div className="cyber-card p-6 border-t-4 border-t-neon-yellow">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold font-orbitron text-neon-yellow">SYSTEM STATUS</h2>
                            <div className="text-xl font-mono text-neon-yellow">
                                {stats.coins} <span className="text-xs text-gray-400">CR</span>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <StatRow
                                label="INTEGRITY (HP)"
                                value={stats.baseStats.hp}
                                statKey="hp"
                                onUpgrade={() => handleUpgrade('hp')}
                                cost={getUpgradeCost('hp', stats.baseStats.hp)}
                                canAfford={stats.coins >= getUpgradeCost('hp', stats.baseStats.hp)}
                                upgrading={upgrading === 'hp'}
                                color="text-red-500"
                                barColor="bg-red-500"
                            />
                            <StatRow
                                label="FIREPOWER (ATK)"
                                value={stats.baseStats.attack}
                                statKey="attack"
                                onUpgrade={() => handleUpgrade('attack')}
                                cost={getUpgradeCost('attack', stats.baseStats.attack)}
                                canAfford={stats.coins >= getUpgradeCost('attack', stats.baseStats.attack)}
                                upgrading={upgrading === 'attack'}
                                color="text-neon-magenta"
                                barColor="bg-neon-magenta"
                            />
                            <StatRow
                                label="PLATING (DEF)"
                                value={stats.baseStats.defense}
                                statKey="defense"
                                onUpgrade={() => handleUpgrade('defense')}
                                cost={getUpgradeCost('defense', stats.baseStats.defense)}
                                canAfford={stats.coins >= getUpgradeCost('defense', stats.baseStats.defense)}
                                upgrading={upgrading === 'defense'}
                                color="text-blue-500"
                                barColor="bg-blue-500"
                            />
                            <StatRow
                                label="VELOCITY (SPD)"
                                value={stats.baseStats.speed}
                                statKey="speed"
                                onUpgrade={() => handleUpgrade('speed')}
                                cost={getUpgradeCost('speed', stats.baseStats.speed)}
                                canAfford={stats.coins >= getUpgradeCost('speed', stats.baseStats.speed)}
                                upgrading={upgrading === 'speed'}
                                color="text-neon-cyan"
                                barColor="bg-neon-cyan"
                            />
                        </div>
                    </div>

                    <button
                        onClick={() => navigate('/lobby')}
                        className="w-full py-4 bg-neon-cyan text-black font-black text-xl tracking-[0.2em] uppercase hover:bg-white transition-all duration-300 clip-path-polygon hover:shadow-[0_0_20px_rgba(0,255,255,0.5)]"
                    >
                        Deploy to Arena
                    </button>
                </div>
            </div>
        </div>
    );
}

function StatRow({ label, value, statKey, onUpgrade, cost, canAfford, upgrading, color, barColor }) {
    return (
        <div className="bg-black/40 p-4 rounded border border-white/5">
            <div className="flex justify-between items-end mb-2">
                <span className={`font-bold font-orbitron ${color}`}>{label}</span>
                <span className="text-2xl font-mono font-bold">{value}</span>
            </div>

            <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-4">
                <div className={`h-full ${barColor} w-full origin-left animate-pulse`} style={{ width: '100%' }}></div>
            </div>

            <div className="flex justify-between items-center">
                <div className="text-xs text-gray-500 font-mono">UPGRADE COST: <span className={canAfford ? 'text-white' : 'text-red-500'}>{cost} CR</span></div>
                <button
                    onClick={onUpgrade}
                    disabled={!canAfford || upgrading}
                    className={`
                        px-4 py-1 text-xs font-bold uppercase tracking-wider border transition-all
                        ${canAfford
                            ? `border-${color.split('-')[1]}-500 text-white hover:bg-white/10`
                            : 'border-gray-700 text-gray-700 cursor-not-allowed'}
                    `}
                >
                    {upgrading ? '...' : 'UPGRADE'}
                </button>
            </div>
        </div>
    );
}
