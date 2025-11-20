import React from 'react';

export default function RankBadge({ rank, size = 'md', showName = true, layout = 'vertical' }) {
    const sizeClasses = {
        sm: 'w-5 h-5 text-[10px] border',
        md: 'w-8 h-8 text-sm border',
        lg: 'w-12 h-12 text-xl border-2',
        xl: 'w-20 h-20 text-3xl border-2'
    };

    const containerClasses = {
        sm: 'gap-0.5',
        md: 'gap-1.5',
        lg: 'gap-2',
        xl: 'gap-3'
    };

    const isHorizontal = layout === 'horizontal';

    return (
        <div className={`flex ${isHorizontal ? 'flex-row items-center' : 'flex-col items-center justify-center'} ${containerClasses[size]} group cursor-default`}>
            <div className={`
                ${sizeClasses[size]} 
                flex items-center justify-center 
                rounded-full 
                ${rank.border} ${rank.bg} ${rank.color}
                shadow-[0_0_10px_rgba(0,0,0,0.3)]
                backdrop-blur-sm bg-opacity-20
                font-bold font-orbitron
                relative overflow-hidden
                group-hover:shadow-[0_0_20px_currentColor]
                transition-all duration-300
            `}>
                <span className="relative z-10 group-hover:animate-pulse">{rank.icon}</span>

                {/* Glitch effect overlay */}
                <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 animate-scan-lines pointer-events-none"></div>
            </div>
            {showName && (
                <div className={`font-orbitron font-bold tracking-widest uppercase ${rank.color} ${size === 'sm' ? 'text-[8px]' : size === 'md' ? 'text-[10px]' : 'text-xs'} group-hover:text-white transition-colors`}>
                    {rank.name}
                </div>
            )}
        </div>
    );
}
