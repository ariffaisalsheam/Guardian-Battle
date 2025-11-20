import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserData } from '../services/marketplaceService';

const DIFFICULTIES = [
    {
        id: 'easy',
        name: 'TRAINING BOT',
        color: 'neon-cyan',
        borderColor: 'border-neon-cyan',
        bgGlow: 'bg-neon-cyan/10',
        ai: {
            name: 'Training Bot Alpha',
            class: 'Warrior',
            hp: 80,
            attack: 8,
            defense: 3,
            avatar: 'set3'
        },
        rewards: {
            xp: 50,
            coins: 30
        },
        description: 'Perfect for beginners. Basic AI with predictable patterns.',
        difficulty: '⭐',
        strategy: 'Mostly uses basic attacks'
    },
    {
        id: 'medium',
        name: 'COMBAT DRONE',
        color: 'neon-yellow',
        borderColor: 'border-neon-yellow',
        bgGlow: 'bg-neon-yellow/10',
        ai: {
            name: 'Combat Drone MK-II',
            class: 'Rogue',
            hp: 100,
            attack: 12,
            defense: 7,
            avatar: 'set4'
        },
        rewards: {
            xp: 100,
            coins: 60
        },
        description: 'Balanced challenge. Uses special attacks and defends strategically.',
        difficulty: '⭐⭐',
        strategy: 'Balanced offensive and defensive play'
    },
    {
        id: 'hard',
        name: 'ELITE GUARDIAN',
        color: 'neon-magenta',
        borderColor: 'border-neon-magenta',
        bgGlow: 'bg-neon-magenta/10',
        ai: {
            name: 'Elite Guardian Omega',
            class: 'Mage',
            hp: 120,
            attack: 15,
            defense: 10,
            avatar: 'set5'
        },
        rewards: {
            xp: 200,
            coins: 100
        },
        description: 'Maximum challenge. Advanced AI with aggressive tactics.',
        difficulty: '⭐⭐⭐',
        strategy: 'Aggressive with smart healing'
    }
];

export default function PracticeModeSetup() {
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [selectedDifficulty, setSelectedDifficulty] = useState(null);
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (currentUser) {
            getUserData(currentUser.uid).then(data => {
                setUserData(data);
                setLoading(false);
            });
        }
    }, [currentUser]);

    const handleStartBattle = () => {
        if (selectedDifficulty) {
            navigate(`/game?difficulty=${selectedDifficulty}`);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-neon-cyan text-2xl font-orbitron animate-pulse">INITIALIZING TRAINING PROTOCOLS...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-bg-dark text-white font-rajdhani relative overflow-hidden">
            {/* Animated Background */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none"></div>

            <div className="relative z-10 max-w-7xl mx-auto p-4 md:p-8 pt-8 md:pt-16">
                {/* Header */}
                <div className="text-center mb-8 md:mb-12">
                    <div className="inline-block px-4 py-1 bg-neon-cyan/10 border border-neon-cyan/30 rounded-full text-neon-cyan text-xs uppercase tracking-widest mb-4 animate-pulse">
                        Training Arena
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-4">
                        SELECT DIFFICULTY
                    </h1>
                    <p className="text-gray-400 text-sm md:text-base max-w-2xl mx-auto">
                        Choose your opponent and test your skills. Higher difficulty yields greater rewards.
                    </p>
                </div>

                {/* Player Stats Preview */}
                <div className="cyber-card p-4 md:p-6 mb-8 max-w-2xl mx-auto">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-xs text-gray-400 uppercase mb-1">Your Guardian</div>
                            <div className="text-xl md:text-2xl font-bold text-neon-cyan font-orbitron">{userData?.username}</div>
                            <div className="text-sm text-gray-400">{userData?.guardianClass} • Level {userData?.level || 1}</div>
                        </div>
                        <div className="grid grid-cols-4 gap-3 text-center">
                            <div>
                                <div className="text-xs text-gray-500">HP</div>
                                <div className="text-lg font-bold text-red-400">{userData?.baseStats?.hp || 100}</div>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500">ATK</div>
                                <div className="text-lg font-bold text-neon-magenta">{userData?.baseStats?.attack || 10}</div>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500">DEF</div>
                                <div className="text-lg font-bold text-blue-400">{userData?.baseStats?.defense || 5}</div>
                            </div>
                            <div>
                                <div className="text-xs text-gray-500">SPD</div>
                                <div className="text-lg font-bold text-neon-cyan">{userData?.baseStats?.speed || 10}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Difficulty Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 mb-8">
                    {DIFFICULTIES.map((diff) => (
                        <div
                            key={diff.id}
                            onClick={() => setSelectedDifficulty(diff.id)}
                            className={`
                                cyber-card p-6 cursor-pointer transition-all duration-300 relative overflow-hidden group
                                ${selectedDifficulty === diff.id
                                    ? `${diff.borderColor} border-2 shadow-[0_0_30px_rgba(0,243,255,0.3)] scale-105`
                                    : 'border-gray-800 hover:border-gray-600 hover:scale-102'}
                            `}
                        >
                            {/* Glow Effect */}
                            {selectedDifficulty === diff.id && (
                                <div className={`absolute inset-0 ${diff.bgGlow} animate-pulse pointer-events-none`}></div>
                            )}

                            <div className="relative z-10">
                                {/* Header */}
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <div className={`text-xs text-${diff.color} font-bold uppercase tracking-wider mb-1`}>
                                            {diff.difficulty}
                                        </div>
                                        <h3 className={`text-xl font-black font-orbitron text-${diff.color}`}>
                                            {diff.name}
                                        </h3>
                                    </div>
                                    {selectedDifficulty === diff.id && (
                                        <div className="w-6 h-6 rounded-full bg-neon-cyan flex items-center justify-center">
                                            <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    )}
                                </div>

                                {/* AI Info */}
                                <div className="mb-4 p-3 bg-black/50 rounded border border-gray-800">
                                    <div className="text-sm text-gray-300 mb-2">{diff.ai.name}</div>
                                    <div className="grid grid-cols-4 gap-2 text-xs text-center">
                                        <div>
                                            <div className="text-gray-500">HP</div>
                                            <div className="font-bold text-red-400">{diff.ai.hp}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-500">ATK</div>
                                            <div className="font-bold text-neon-magenta">{diff.ai.attack}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-500">DEF</div>
                                            <div className="font-bold text-blue-400">{diff.ai.defense}</div>
                                        </div>
                                        <div>
                                            <div className="text-gray-500">CLASS</div>
                                            <div className="font-bold text-neon-cyan text-[10px]">{diff.ai.class}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Description */}
                                <p className="text-xs text-gray-400 mb-4 leading-relaxed min-h-[3rem]">
                                    {diff.description}
                                </p>

                                {/* Strategy */}
                                <div className="text-xs text-gray-500 italic mb-4">
                                    💡 {diff.strategy}
                                </div>

                                {/* Rewards */}
                                <div className="flex justify-between items-center pt-4 border-t border-gray-800">
                                    <div>
                                        <div className="text-xs text-gray-500">REWARDS</div>
                                        <div className="flex gap-3 mt-1">
                                            <span className="text-sm font-bold text-green-400">+{diff.rewards.xp} XP</span>
                                            <span className="text-sm font-bold text-neon-yellow">+{diff.rewards.coins} CR</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4 max-w-2xl mx-auto">
                    <button
                        onClick={() => navigate('/lobby')}
                        className="flex-1 py-4 border border-gray-700 text-gray-400 hover:bg-gray-800 transition-all font-bold uppercase tracking-wider"
                    >
                        Back to Lobby
                    </button>
                    <button
                        onClick={handleStartBattle}
                        disabled={!selectedDifficulty}
                        className={`
                            flex-1 py-4 font-black text-lg uppercase tracking-widest transition-all
                            ${selectedDifficulty
                                ? 'bg-neon-cyan text-black hover:bg-white shadow-[0_0_20px_rgba(0,243,255,0.5)]'
                                : 'bg-gray-800 text-gray-600 cursor-not-allowed'}
                        `}
                    >
                        {selectedDifficulty ? 'START TRAINING' : 'SELECT DIFFICULTY'}
                    </button>
                </div>
            </div>
        </div>
    );
}

export { DIFFICULTIES };
