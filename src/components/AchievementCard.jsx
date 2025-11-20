import React from 'react';

export default function AchievementCard({ achievement, unlocked, progress }) {
    const { name, description, icon, tier, category } = achievement;
    const percentage = progress?.percentage || 0;

    return (
        <div
            className={`
                cyber-card p-4 relative overflow-hidden transition-all duration-300
                ${unlocked
                    ? `${tier.border} border-2 shadow-[0_0_20px_${tier.glow}]`
                    : 'border-gray-800 opacity-60 grayscale hover:grayscale-0'
                }
                hover:scale-105
            `}
        >
            {/* Tier glow effect */}
            {unlocked && (
                <div
                    className="absolute inset-0 opacity-10 pointer-events-none"
                    style={{ backgroundColor: tier.color }}
                />
            )}

            <div className="relative z-10">
                {/* Icon and Status */}
                <div className="flex items-start gap-3 mb-3">
                    <div
                        className={`
                            text-4xl transition-all duration-300
                            ${unlocked ? 'filter drop-shadow-[0_0_10px_currentColor]' : ''}
                        `}
                        style={{ color: unlocked ? tier.color : '#666' }}
                    >
                        {icon}
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                            <h3 className={`font-bold font-orbitron text-lg ${unlocked ? 'text-white' : 'text-gray-500'}`}>
                                {name}
                            </h3>
                            {unlocked ?
                                (
                                    <div
                                        className="text-xs px-2 py-1 rounded"
                                        style={{
                                            backgroundColor: tier.color + '20',
                                            color: tier.color,
                                            border: `1px solid ${tier.color}`
                                        }}
                                    >
                                        {tier.name}
                                    </div>
                                ) : null
                            }
                        </div>
                        <p className="text-xs text-gray-400 mb-1">{description}</p>
                        <p className="text-[10px] text-gray-600 uppercase tracking-wider">{category}</p>
                    </div>
                </div>

                {/* Progress bar for locked achievements */}
                {!unlocked && progress && (
                    <div className="mt-3">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-xs text-gray-500">Progress</span>
                            <span className="text-xs text-gray-400 font-bold">
                                {progress.current}/{progress.target}
                            </span>
                        </div>
                        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-neon-cyan to-neon-magenta transition-all duration-500"
                                style={{ width: `${percentage}%` }}
                            />
                        </div>
                    </div>
                )}

                {/* Unlocked indicator */}
                {unlocked && (
                    <div className="mt-3 flex items-center gap-2 text-xs">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: tier.color }} />
                        <span style={{ color: tier.color }} className="font-bold">UNLOCKED</span>
                    </div>
                )}
            </div>
        </div>
    );
}
