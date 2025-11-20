import React from 'react';

export default function LevelProgress({ progress, rank, size = 'md' }) {
    const heightClasses = {
        sm: 'h-0.5',
        md: 'h-1',
        lg: 'h-2'
    };

    return (
        <div className="w-full">
            <div className="flex justify-between items-end mb-1 font-rajdhani font-bold">
                <span className="text-gray-500 text-[10px] tracking-wider">XP</span>
                <span className={`${rank.color} text-[10px] font-mono`}>
                    {Math.floor(progress.xpProgress)}<span className="text-gray-600">/</span>{progress.xpNeeded}
                </span>
            </div>
            <div className={`w-full bg-gray-900/50 rounded-full overflow-hidden ${heightClasses[size]} border border-white/5`}>
                <div
                    className={`h-full transition-all duration-500 ease-out relative ${rank.bg.replace('/10', '')}`}
                    style={{ width: `${progress.percent}%`, backgroundColor: 'currentColor' }}
                >
                    <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                </div>
            </div>
        </div>
    );
}
