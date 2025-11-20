import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BottomNav from './BottomNav';
import UserAvatar from './UserAvatar';
import { getPlayerStats } from '../services/profileService';
import { useState, useEffect } from 'react';

export default function Layout() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [userProfile, setUserProfile] = useState(null);
    const isGameScreen = location.pathname.startsWith('/battle') || location.pathname === '/game';

    useEffect(() => {
        if (currentUser) {
            getPlayerStats(currentUser.uid).then(setUserProfile).catch(console.error);
        } else {
            setUserProfile(null);
        }
    }, [currentUser]);

    // Hide top nav on game screen if desired, but for now let's keep it consistent or minimal
    // We'll hide the main top nav on mobile since we have bottom nav

    async function handleLogout() {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error("Failed to log out", error);
        }
    }

    return (
        <div className="min-h-screen bg-bg-dark text-white font-rajdhani relative flex flex-col">
            {/* Desktop/Tablet Top Navigation - Hidden on Mobile and Game Screens */}
            {!isGameScreen && (
                <nav className="hidden md:flex justify-between items-center px-4 py-4 md:px-5 md:py-5 lg:px-6 lg:py-6 border-b border-white/10 backdrop-blur-md bg-bg-dark/80 sticky top-0 z-40">
                    <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() => navigate('/')}
                    >
                        <div className="text-xl md:text-2xl font-black font-orbitron tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-magenta hidden sm:block">
                            GUARDIAN <span className="text-white">BATTLE</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-4 md:gap-5 lg:gap-6">
                        <button onClick={() => navigate('/marketplace')} className={`text-xs md:text-sm hover:text-white transition-colors font-orbitron tracking-wider uppercase ${location.pathname === '/marketplace' ? 'text-neon-yellow' : 'text-gray-400'}`}>Marketplace</button>
                        <button onClick={() => navigate('/leaderboard')} className={`text-xs md:text-sm hover:text-white transition-colors font-orbitron tracking-wider uppercase ${location.pathname === '/leaderboard' ? 'text-neon-cyan' : 'text-gray-400'}`}>Leaderboard</button>
                        <button onClick={() => navigate('/achievements')} className={`text-xs md:text-sm hover:text-white transition-colors font-orbitron tracking-wider uppercase ${location.pathname === '/achievements' ? 'text-neon-magenta' : 'text-gray-400'}`}>Achievements</button>
                        <button onClick={() => navigate('/guide')} className={`text-xs md:text-sm hover:text-white transition-colors font-orbitron tracking-wider uppercase ${location.pathname === '/guide' ? 'text-green-400' : 'text-gray-400'}`}>Guide</button>
                        <span className="text-xs md:text-sm text-gray-500 font-mono border-l border-gray-700 pl-4 md:pl-5 lg:pl-6 hidden lg:inline">{currentUser?.email}</span>
                        {userProfile && (
                            <div className="w-8 h-8 rounded-full border border-neon-cyan/50 overflow-hidden cursor-pointer" onClick={() => navigate('/profile')}>
                                <UserAvatar
                                    username={userProfile.username}
                                    avatarStyle={userProfile.avatarStyle}
                                    size="sm"
                                    className="w-full h-full"
                                />
                            </div>
                        )}
                        <button
                            onClick={handleLogout}
                            className="px-3 py-1 md:px-4 md:py-1 border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white transition-all duration-300 text-[10px] md:text-xs uppercase tracking-widest touch-target"
                        >
                            Disconnect
                        </button>
                    </div>
                </nav>
            )}

            {/* Mobile Top Header - Minimal - Hidden on Game Screens */}
            {!isGameScreen && (
                <div className="md:hidden flex justify-between items-center px-3 py-3 sm:px-4 sm:py-3.5 border-b border-white/5 bg-bg-dark/90 backdrop-blur-md sticky top-0 z-40 safe-area-top">
                    <div className="flex items-center gap-2">
                        <div className="text-lg sm:text-xl font-black font-orbitron tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan to-neon-magenta">
                            GUARDIAN <span className="text-white">BATTLE</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/guide')}
                            className="w-7 h-7 rounded-full border border-neon-cyan/50 flex items-center justify-center text-neon-cyan hover:bg-neon-cyan hover:text-black transition-all"
                        >
                            <span className="text-xs">?</span>
                        </button>
                        {userProfile && (
                            <div className="w-7 h-7 rounded-full border border-neon-cyan/50 overflow-hidden" onClick={() => navigate('/profile')}>
                                <UserAvatar
                                    username={userProfile.username}
                                    avatarStyle={userProfile.avatarStyle}
                                    size="sm"
                                    className="w-full h-full"
                                />
                            </div>
                        )}
                        <button
                            onClick={handleLogout}
                            className="text-[10px] sm:text-xs text-red-500 font-mono uppercase touch-target"
                        >
                            [LOGOUT]
                        </button>
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            <main className={`flex-grow relative overflow-x-hidden ${isGameScreen ? '' : 'pb-20 md:pb-0'}`}>
                <Outlet />
            </main>

            {/* Mobile Bottom Navigation */}
            {!isGameScreen && <BottomNav />}
        </div>
    );
}
