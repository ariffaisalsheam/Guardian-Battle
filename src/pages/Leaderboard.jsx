import React, { useState, useEffect } from 'react';
import { getLeaderboard } from '../services/leaderboardService';
import { useNavigate } from 'react-router-dom';
import UserAvatar from '../components/UserAvatar';
import ProfileModal from '../components/ProfileModal';

export default function Leaderboard() {
    const [leaders, setLeaders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [sortBy, setSortBy] = useState('rating'); // 'rating', 'richest', 'wins'
    const [selectedUser, setSelectedUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        async function fetchLeaderboard() {
            setLoading(true);
            try {
                const data = await getLeaderboard(sortBy);
                setLeaders(data);
            } catch (error) {
                console.error("Failed to fetch leaderboard", error);
                setError("Access Denied: Check Database Permissions");
            } finally {
                setLoading(false);
            }
        }

        fetchLeaderboard();
    }, [sortBy]);

    const getRankBadge = (index) => {
        if (index === 0) return '👑';
        if (index === 1) return '🥈';
        if (index === 2) return '🥉';
        return `#${index + 1}`;
    };

    const getRankTitle = (level) => {
        const lvl = level || 1;
        if (lvl >= 50) return 'LEGEND';
        if (lvl >= 30) return 'ELITE';
        if (lvl >= 20) return 'VETERAN';
        if (lvl >= 10) return 'SOLDIER';
        return 'ROOKIE';
    };

    const getRankColor = (level) => {
        const lvl = level || 1;
        if (lvl >= 50) return 'text-neon-magenta';
        if (lvl >= 30) return 'text-neon-cyan';
        if (lvl >= 20) return 'text-yellow-400';
        if (lvl >= 10) return 'text-blue-400';
        return 'text-gray-400';
    };

    const Podium = ({ players }) => {
        const top3 = [players[1], players[0], players[2]].filter(Boolean); // Order: 2nd, 1st, 3rd

        return (
            <div className="flex justify-center items-end gap-2 sm:gap-4 mb-8 sm:mb-12 mt-4 sm:mt-8 h-48 sm:h-64">
                {top3.map((player, index) => {
                    // Adjust index for display logic since we reordered array
                    const actualRank = player === players[0] ? 0 : player === players[1] ? 1 : 2;
                    const height = actualRank === 0 ? 'h-full' : actualRank === 1 ? 'h-4/5' : 'h-3/5';
                    const color = actualRank === 0 ? 'border-neon-yellow shadow-neon-yellow/20' : actualRank === 1 ? 'border-gray-300 shadow-gray-300/20' : 'border-orange-400 shadow-orange-400/20';
                    const scale = actualRank === 0 ? 'scale-110 z-10' : 'scale-100 z-0';

                    return (
                        <div
                            key={player.id}
                            className={`flex flex-col items-center transition-all duration-500 ${scale} w-1/3 max-w-[120px] cursor-pointer hover:brightness-110`}
                            onClick={() => setSelectedUser(player.id)}
                        >
                            <div className="mb-2 relative">
                                <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-2xl animate-bounce">
                                    {actualRank === 0 ? '👑' : actualRank === 1 ? '🥈' : '🥉'}
                                </div>
                                <UserAvatar
                                    username={player.username}
                                    avatarStyle={player.avatarStyle}
                                    size={actualRank === 0 ? 'lg' : 'md'}
                                    className={`border-2 ${color}`}
                                />
                            </div>

                            <div className={`w-full ${height} cyber-card bg-black/40 backdrop-blur-sm flex flex-col items-center justify-start pt-2 sm:pt-4 border-t-4 ${actualRank === 0 ? 'border-t-neon-yellow' : actualRank === 1 ? 'border-t-gray-300' : 'border-t-orange-400'}`}>
                                <div className="font-bold text-xs sm:text-sm truncate w-full text-center px-1">{player.username}</div>
                                <div className={`text-[10px] font-bold ${getRankColor(player.level)}`}>LVL {player.level || 1}</div>
                                <div className="mt-auto mb-2 sm:mb-4 text-center">
                                    <div className="text-lg sm:text-xl font-bold text-white">
                                        {sortBy === 'richest' ? (player.coins || 0).toLocaleString() :
                                            sortBy === 'wins' ? (player.wins || 0) :
                                                (player.rating || 1000)}
                                    </div>
                                    <div className="text-[8px] sm:text-[10px] text-gray-400 uppercase">
                                        {sortBy === 'richest' ? 'Credits' :
                                            sortBy === 'wins' ? 'Wins' :
                                                'Rating'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-bg-dark text-white p-3 sm:p-4 md:p-6 lg:p-8 pb-24 font-rajdhani relative overflow-hidden">
            {/* Background Elements */}
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent opacity-50"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-neon-magenta/10 blur-[100px] rounded-full pointer-events-none"></div>

            <div className="flex items-center justify-between mb-6 gap-3">
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 font-orbitron tracking-wider">
                    ELITE <span className="text-neon-cyan">OPERATIVES</span>
                </h1>
            </div>

            {/* Tabs */}
            <div className="flex p-1 bg-black/40 rounded-lg border border-gray-800 mb-6 w-full max-w-md mx-auto backdrop-blur-sm">
                {['rating', 'richest', 'wins'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setSortBy(tab)}
                        className={`flex-1 py-2 text-xs sm:text-sm font-bold uppercase tracking-wider rounded transition-all duration-300 ${sortBy === tab
                            ? 'bg-neon-cyan text-black shadow-[0_0_10px_rgba(0,243,255,0.3)]'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        {tab === 'richest' ? 'Richest' : tab === 'wins' ? 'Veterans' : 'Top Rated'}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center h-64">
                    <div className="w-16 h-16 border-4 border-neon-cyan border-t-transparent rounded-full animate-spin mb-4"></div>
                    <div className="text-neon-cyan font-orbitron animate-pulse tracking-widest">ACCESSING DATABASE...</div>
                </div>
            ) : error ? (
                <div className="cyber-card p-8 text-center border-red-500">
                    <h2 className="text-2xl text-red-500 font-orbitron mb-4">SYSTEM ERROR</h2>
                    <p className="text-gray-400">{error}</p>
                </div>
            ) : (
                <div className="max-w-3xl mx-auto">
                    {leaders.length > 0 && <Podium players={leaders.slice(0, 3)} />}

                    <div className="space-y-2">
                        {leaders.slice(3).map((player, index) => (
                            <div
                                key={player.id}
                                className="cyber-card p-3 flex items-center gap-3 sm:gap-4 hover:border-neon-cyan/50 transition-all duration-300 group bg-black/40 backdrop-blur-sm cursor-pointer"
                                onClick={() => setSelectedUser(player.id)}
                            >
                                <div className="w-8 text-center font-bold text-gray-500 font-mono text-lg">
                                    #{index + 4}
                                </div>

                                <UserAvatar
                                    username={player.username}
                                    avatarStyle={player.avatarStyle}
                                    size="sm"
                                    className="border border-gray-700 group-hover:border-neon-cyan transition-colors"
                                />

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-sm sm:text-base truncate text-white group-hover:text-neon-cyan transition-colors">
                                            {player.username || 'Unknown Operative'}
                                        </h3>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded border border-current ${getRankColor(player.level)}`}>
                                            LVL {player.level || 1}
                                        </span>
                                    </div>
                                    <div className="flex gap-3 text-[10px] text-gray-400 mt-0.5">
                                        <span>W: <span className="text-white">{player.wins || 0}</span></span>
                                        <span>L: <span className="text-white">{player.losses || 0}</span></span>
                                        <span>WR: <span className="text-neon-cyan">{player.wins + player.losses > 0 ? Math.round((player.wins / (player.wins + player.losses)) * 100) : 0}%</span></span>
                                    </div>
                                </div>

                                <div className="text-right">
                                    <div className="text-base sm:text-lg font-bold text-white font-mono">
                                        {sortBy === 'richest' ? (player.coins || 0).toLocaleString() :
                                            sortBy === 'wins' ? (player.wins || 0) :
                                                (player.rating || 1000)}
                                    </div>
                                    <div className="text-[9px] text-gray-500 uppercase">
                                        {sortBy === 'richest' ? 'Credits' :
                                            sortBy === 'wins' ? 'Wins' :
                                                'Rating'}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {leaders.length === 0 && (
                        <div className="text-center p-8 text-gray-500 border border-dashed border-gray-800 rounded">
                            No operatives found in the database.
                        </div>
                    )}
                </div>
            )}

            <ProfileModal
                isOpen={!!selectedUser}
                onClose={() => setSelectedUser(null)}
                userId={selectedUser}
            />
        </div>
    );
}
