import React, { useState } from 'react';
import { GUARDIAN_CLASSES, CLASS_CONFIG } from '../config/guardianClasses';

export default function GuardianClassDetailsModal({ isOpen, onClose, currentClass }) {
    const [viewClass, setViewClass] = useState(currentClass || GUARDIAN_CLASSES.WARRIOR);

    if (!isOpen) return null;

    const classData = CLASS_CONFIG[viewClass];

    return (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-bg-panel border border-neon-cyan/30 p-6 max-w-2xl w-full relative shadow-[0_0_50px_rgba(0,243,255,0.2)] max-h-[90vh] overflow-y-auto custom-scrollbar">
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                >
                    ✕
                </button>

                {/* Header */}
                <div className="text-center mb-8">
                    <h2 className="text-3xl md:text-4xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-magenta mb-2">
                        GUARDIAN DATABASE
                    </h2>
                    <div className="h-1 w-24 bg-neon-cyan mx-auto rounded-full shadow-[0_0_10px_var(--neon-cyan)]"></div>
                </div>

                {/* Class Selection Tabs */}
                <div className="flex justify-center gap-2 mb-6 overflow-x-auto pb-2">
                    {Object.values(GUARDIAN_CLASSES).map((cls) => (
                        <button
                            key={cls}
                            onClick={() => setViewClass(cls)}
                            className={`px-4 py-2 rounded border font-orbitron font-bold text-sm transition-all whitespace-nowrap ${viewClass === cls
                                ? 'bg-neon-cyan/20 border-neon-cyan text-neon-cyan shadow-[0_0_15px_rgba(0,243,255,0.3)]'
                                : 'bg-black/40 border-gray-700 text-gray-400 hover:border-gray-500'
                                }`}
                        >
                            {cls}
                        </button>
                    ))}
                </div>

                {/* Class Content */}
                <div className="space-y-6 animate-fade-in key={viewClass}"> {/* Key forces re-render for animation */}

                    {/* Description */}
                    <div className="text-center">
                        <h3 className="text-2xl font-bold text-white font-orbitron mb-2">{classData.name}</h3>
                        <p className="text-gray-300 italic">"{classData.description}"</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="bg-black/40 border border-gray-800 p-4 rounded">
                        <h4 className="text-neon-cyan font-bold uppercase tracking-wider mb-4 text-sm border-b border-gray-800 pb-2">
                            Combat Parameters
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <StatBar label="HP Modifier" value={classData.stats.hp} max={15} min={-10} color="green" />
                            <StatBar label="Attack Modifier" value={classData.stats.attack} max={10} min={-5} color="red" />
                            <StatBar label="Defense Modifier" value={classData.stats.defense} max={10} min={-5} color="blue" />
                            <StatBar label="Speed Modifier" value={classData.stats.speed} max={10} min={-5} color="yellow" />
                            <StatBar label="Max Energy" value={classData.stats.maxEnergy} max={30} min={0} color="magenta" />
                        </div>
                    </div>

                    {/* Special Ability */}
                    <div className="bg-neon-magenta/5 border border-neon-magenta/30 p-4 rounded relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-2 opacity-10 text-6xl">⚡</div>
                        <h4 className="text-neon-magenta font-bold uppercase tracking-wider mb-3 text-sm border-b border-neon-magenta/20 pb-2">
                            Special Ability: {classData.specialAbility.name}
                        </h4>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="md:col-span-2">
                                <p className="text-white mb-2">{classData.specialAbility.description}</p>
                                <div className="text-xs text-gray-400">
                                    <span className="text-neon-magenta font-bold">Effect:</span> {formatEffect(classData.specialAbility.effect)}
                                </div>
                            </div>
                            <div className="flex flex-col justify-center items-center bg-black/40 rounded p-2 border border-neon-magenta/20">
                                <div className="text-xs text-gray-400 uppercase">Energy Cost</div>
                                <div className="text-2xl font-black text-neon-cyan">{classData.specialAbility.energyCost}</div>
                            </div>
                        </div>
                    </div>

                    {/* Info Footer */}
                    <div className="text-center text-xs text-gray-500 mt-8 pt-4 border-t border-gray-800">
                        <p>To change your class, go to <span className="text-white font-bold">Edit Profile</span> and select a new class from the dropdown.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatBar({ label, value, max, min, color }) {
    // Normalize value to percentage (0-100) based on range
    const range = max - min;
    const normalizedValue = ((value - min) / range) * 100;

    const colorClasses = {
        green: 'bg-green-500',
        red: 'bg-red-500',
        blue: 'bg-blue-500',
        yellow: 'bg-yellow-400',
        magenta: 'bg-neon-magenta'
    };

    return (
        <div className="mb-2">
            <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-400 uppercase">{label}</span>
                <span className={`font-mono font-bold ${value > 0 ? 'text-green-400' : value < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                    {value > 0 ? '+' : ''}{value}
                </span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div
                    className={`h-full ${colorClasses[color] || 'bg-white'} transition-all duration-500`}
                    style={{ width: `${Math.max(5, Math.min(100, normalizedValue))}%` }}
                ></div>
            </div>
        </div>
    );
}

function formatEffect(effect) {
    return effect.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}
