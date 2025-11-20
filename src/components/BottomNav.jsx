import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function BottomNav() {
    const navigate = useNavigate();
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'BASE', icon: '🏠' },
        { path: '/lobby', label: 'LOBBY', icon: '⚔️' },
        { path: '/marketplace', label: 'MARKET', icon: '⚡' },
        { path: '/leaderboard', label: 'RANK', icon: '🏆' },
        { path: '/profile', label: 'PROFILE', icon: '👤' },
    ];

    return (
        <div className="fixed bottom-0 left-0 w-full bg-bg-dark/95 backdrop-blur-md border-t border-white/10 z-50 md:hidden safe-area-bottom">
            <div className="flex justify-around items-center h-16 sm:h-18">
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <button
                            key={item.path}
                            onClick={() => navigate(item.path)}
                            className={`flex flex-col items-center justify-center w-full h-full transition-colors duration-300 touch-target-comfortable ${isActive ? 'text-neon-cyan' : 'text-gray-500 hover:text-gray-300 active:text-gray-400'
                                }`}
                        >
                            <span className={`text-lg sm:text-xl mb-0.5 sm:mb-1 ${isActive ? 'scale-110' : ''} transition-transform`}>
                                {item.icon}
                            </span>
                            <span className="text-[9px] sm:text-[10px] font-orbitron tracking-widest">
                                {item.label}
                            </span>
                            {isActive && (
                                <div className="absolute bottom-0 w-6 sm:w-8 h-0.5 bg-neon-cyan shadow-[0_0_10px_#00f3ff]"></div>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
