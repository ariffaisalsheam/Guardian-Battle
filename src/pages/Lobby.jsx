import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserData } from '../services/marketplaceService';
import {
    setOnlineStatus,
    setOfflineStatus,
    listenToOnlinePlayers,
    sendChallenge,
    listenToChallenges,
    acceptChallenge,
    declineChallenge,
    listenToUserBattles,
    getBattleStatus
} from '../services/multiplayerService';
import Modal from '../components/Modal';
import { calculateLevel, calculateRank, getNextLevelProgress } from '../utils/levelUtils';
import RankBadge from '../components/RankBadge';
import LevelDetailsModal from '../components/LevelDetailsModal';
import RatingDetailsModal from '../components/RatingDetailsModal';
import UserAvatar from '../components/UserAvatar';
import BattleRewardsPreview from '../components/BattleRewardsPreview';
import { getBattleRewardPreview } from '../utils/rewardsUtils';
import { useToast } from '../context/ToastContext';

export default function Lobby() {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const { success, error: toastError, info } = useToast();
    const [userData, setUserData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [onlinePlayers, setOnlinePlayers] = useState([]);
    const [incomingChallenges, setIncomingChallenges] = useState([]);
    const [sentChallenges, setSentChallenges] = useState(new Set());
    const [modal, setModal] = useState({ isOpen: false, title: '', message: '', type: 'info' });
    const [showLevelModal, setShowLevelModal] = useState(false);
    const [showRatingModal, setShowRatingModal] = useState(false);
    const [showRewardsPreview, setShowRewardsPreview] = useState(false);
    const [pendingChallenge, setPendingChallenge] = useState(null);
    const [pendingChallengePlayer, setPendingChallengePlayer] = useState(null);

    useEffect(() => {
        loadUserData();
    }, [currentUser]);

    useEffect(() => {
        if (!currentUser || !userData) return;

        // Set online status
        setOnlineStatus(currentUser.uid, userData);

        // Listen to online players
        const unsubscribePlayers = listenToOnlinePlayers((players) => {
            const others = players.filter(p => p.userId !== currentUser.uid);
            setOnlinePlayers(others);
        });

        // Listen to incoming challenges
        const unsubscribeChallenges = listenToChallenges(currentUser.uid, (challenges) => {
            setIncomingChallenges(challenges);
        });

        // Listen for game start (when challenge is accepted)
        const unsubscribeBattles = listenToUserBattles(currentUser.uid, async (battleId) => {
            if (battleId) {
                // Check if battle is active before redirecting
                const status = await getBattleStatus(battleId);
                if (status && status !== 'ended') {
                    navigate(`/battle/${battleId}`);
                }
            }
        });

        // Cleanup
        return () => {
            setOfflineStatus(currentUser.uid);
            unsubscribePlayers();
            unsubscribeChallenges();
            unsubscribeBattles();
        };
    }, [currentUser, userData]);

    const loadUserData = async () => {
        if (!currentUser) return;
        try {
            const data = await getUserData(currentUser.uid);
            setUserData(data);
        } catch (err) {
            console.error('Error loading user data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handlePracticeMode = () => {
        navigate('/practice');
    };

    const handleSendChallenge = (targetPlayer) => {
        if (!currentUser || !userData) return;

        // Show rewards preview before sending challenge
        setPendingChallengePlayer(targetPlayer);
        setShowRewardsPreview(true);
    };

    const confirmSendChallenge = async () => {
        if (!currentUser || !userData || !pendingChallengePlayer) return;

        setShowRewardsPreview(false);

        try {
            await sendChallenge(currentUser.uid, pendingChallengePlayer.userId, userData);
            setSentChallenges(prev => new Set(prev).add(pendingChallengePlayer.userId));
            setPendingChallengePlayer(null);
            success(`CHALLENGE SENT TO ${pendingChallengePlayer.username}`);
            setTimeout(() => {
                setSentChallenges(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(pendingChallengePlayer?.userId);
                    return newSet;
                });
            }, 30000);
        } catch (error) {
            console.error('Error sending challenge:', error);
            toastError('FAILED TO SEND CHALLENGE');
            setPendingChallengePlayer(null);
        }
    };

    const handleAcceptChallenge = (challenge) => {
        if (!currentUser || !userData) return;

        // Show rewards preview before accepting
        setPendingChallenge(challenge);
        setShowRewardsPreview(true);
    };

    const confirmAcceptChallenge = async () => {
        if (!currentUser || !pendingChallenge) return;

        setShowRewardsPreview(false);

        try {
            const battleId = await acceptChallenge(currentUser.uid, pendingChallenge.challengeId, pendingChallenge);
            setPendingChallenge(null);
            success('CHALLENGE ACCEPTED - INITIALIZING BATTLE');
            navigate(`/battle/${battleId}`);
        } catch (error) {
            console.error('Error accepting challenge:', error);
            toastError('FAILED TO ACCEPT CHALLENGE');
            setPendingChallenge(null);
        }
    };

    const handleDeclineChallenge = async (challenge) => {
        if (!currentUser) return;

        try {
            await declineChallenge(currentUser.uid, challenge.challengeId);
            info('CHALLENGE DECLINED');
        } catch (error) {
            console.error('Error declining challenge:', error);
            toastError('ERROR DECLINING CHALLENGE');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-bg-dark flex flex-col items-center justify-center">
                <div className="text-neon-cyan text-4xl font-orbitron animate-pulse mb-4">LOADING SYSTEMS...</div>
                <div className="w-64 h-1 bg-gray-800 rounded overflow-hidden">
                    <div className="h-full bg-neon-cyan animate-progress"></div>
                </div>
            </div>
        );
    }

    const calculatedLevel = userData ? calculateLevel(userData.xp || 0) : 1;
    const currentRank = userData ? calculateRank(calculatedLevel) : null;
    const levelProgress = userData ? getNextLevelProgress(userData.xp || 0, calculatedLevel) : null;

    const winRate = userData ? (userData.wins + userData.losses > 0
        ? ((userData.wins / (userData.wins + userData.losses)) * 100).toFixed(1)
        : 0) : 0;

    return (
        <div className="min-h-screen bg-bg-dark text-white font-rajdhani pb-20 md:pb-8 relative overflow-hidden">
            {/* Animated scan lines effect */}
            <div className="absolute inset-0 pointer-events-none opacity-5">
                <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_50%,rgba(0,243,255,0.1)_50%)] bg-[length:100%_4px] animate-scan-lines"></div>
            </div>

            {/* Grid background */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

            <div className="relative z-10 max-w-6xl mx-auto p-3 sm:p-4 md:p-6 lg:p-8">
                {/* Header Section */}
                <div className="mb-6 sm:mb-7 md:mb-8 lg:mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
                    <div className="flex-1">
                        <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black font-orbitron text-transparent bg-clip-text bg-gradient-to-r from-neon-cyan via-neon-magenta to-neon-cyan bg-[length:200%_auto] animate-gradient mb-2">
                            BATTLE LOBBY
                        </h1>
                        <p className="text-gray-400 text-xs sm:text-sm md:text-base flex items-center gap-2">
                            <span className="inline-block w-1.5 h-1.5 bg-neon-cyan rounded-full animate-pulse"></span>
                            Challenge online players or practice against AI
                        </p>
                    </div>
                    {currentRank && (
                        <div
                            className="cursor-pointer hover:scale-105 transition-all duration-300 hover:drop-shadow-[0_0_15px_rgba(0,243,255,0.5)] touch-target bg-black/40 p-2 rounded border border-white/10 hover:border-neon-cyan/50 backdrop-blur-sm"
                            onClick={() => setShowLevelModal(true)}
                        >
                            <RankBadge rank={currentRank} size="lg" layout="horizontal" />
                        </div>
                    )}
                </div>

                {/* Incoming Challenges - Enhanced */}
                {incomingChallenges.length > 0 && (
                    <div className="mb-6 sm:mb-7 md:mb-8 space-y-3 sm:space-y-4">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neon-magenta to-transparent"></div>
                            <span className="text-neon-magenta text-xs font-orbitron tracking-wider">INCOMING CHALLENGES</span>
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neon-magenta to-transparent"></div>
                        </div>
                        {incomingChallenges.map((challenge, index) => (
                            <div
                                key={challenge.challengeId}
                                className="cyber-card p-4 sm:p-5 border-2 border-neon-magenta relative overflow-hidden group animate-fade-in"
                                style={{ animationDelay: `${index * 100}ms` }}
                            >
                                {/* Glowing edge effect */}
                                <div className="absolute inset-0 bg-gradient-to-r from-neon-magenta/0 via-neon-magenta/20 to-neon-magenta/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                                <div className="relative flex flex-col xs:flex-row items-start xs:items-center justify-between gap-3 xs:gap-4">
                                    <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                                        <div className="relative">
                                            <UserAvatar
                                                username={challenge.from.username}
                                                avatarStyle={challenge.from.avatarStyle}
                                                size="md"
                                                className="border-2 border-neon-magenta flex-shrink-0"
                                            />
                                            <div className="absolute -top-1 -right-1 w-4 h-4 bg-neon-magenta rounded-full animate-ping"></div>
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="text-xs sm:text-sm text-yellow-400 font-bold mb-0.5 flex items-center gap-1.5">
                                                ⚔️ <span className="animate-pulse">INCOMING CHALLENGE!</span>
                                            </div>
                                            <div className="font-bold text-white text-base sm:text-lg truncate">{challenge.from.username}</div>
                                            <div className="text-xs sm:text-sm text-gray-400 truncate">
                                                {challenge.from.guardianClass} • Level {challenge.from.level} • {challenge.from.rating} Rating
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2 w-full xs:w-auto">
                                        <button
                                            onClick={() => handleAcceptChallenge(challenge)}
                                            className="flex-1 xs:flex-none bg-gradient-to-r from-green-600 to-green-500 hover:from-green-500 hover:to-green-400 text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded font-bold text-sm sm:text-base touch-target shadow-lg hover:shadow-green-500/50 transition-all duration-300"
                                        >
                                            ✓ ACCEPT
                                        </button>
                                        <button
                                            onClick={() => handleDeclineChallenge(challenge)}
                                            className="flex-1 xs:flex-none bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white px-4 sm:px-5 py-2.5 sm:py-3 rounded font-bold text-sm sm:text-base touch-target shadow-lg hover:shadow-red-500/50 transition-all duration-300"
                                        >
                                            ✗ DECLINE
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 md:gap-7 mb-6 sm:mb-7 md:mb-8">
                    {/* Practice Mode Card - Enhanced */}
                    <div className="lg:col-span-1">
                        <div
                            className="cyber-card p-5 sm:p-6 md:p-7 hover:-translate-y-2 transition-all duration-500 cursor-pointer border-t-4 border-t-neon-yellow h-full touch-target-comfortable group relative overflow-hidden"
                            onClick={handlePracticeMode}
                        >
                            {/* Animated gradient background */}
                            <div className="absolute inset-0 bg-gradient-to-br from-neon-yellow/5 via-transparent to-neon-yellow/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                            <div className="relative text-center">
                                <div className="text-5xl sm:text-6xl mb-4 animate-bounce-slow">🤖</div>
                                <h3 className="text-xl sm:text-2xl md:text-3xl font-black font-orbitron text-neon-yellow mb-3 sm:mb-4 tracking-wider">
                                    PRACTICE MODE
                                </h3>
                                <p className="text-gray-300 mb-4 sm:mb-5 text-sm sm:text-base font-medium">
                                    Train against AI opponents
                                </p>

                                <div className="bg-black/30 rounded p-3 mb-4 sm:mb-5 border border-neon-yellow/20">
                                    <div className="space-y-2 text-xs sm:text-sm text-gray-400">
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="text-green-400">✓</span>
                                            <span>Earn XP & Coins</span>
                                        </div>
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="text-blue-400">✓</span>
                                            <span>Test New Strategies</span>
                                        </div>
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="text-yellow-400">✓</span>
                                            <span>No Rating Risk</span>
                                        </div>
                                    </div>
                                </div>

                                <button className="w-full bg-gradient-to-r from-neon-yellow to-yellow-500 text-black px-5 sm:px-6 py-3 sm:py-3.5 rounded font-black text-sm sm:text-base md:text-lg touch-target shadow-lg shadow-neon-yellow/30 hover:shadow-neon-yellow/50 transition-all duration-300 hover:scale-105 font-orbitron">
                                    START TRAINING →
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Online Players - Enhanced */}
                    <div className="lg:col-span-2">
                        <div className="cyber-card p-5 sm:p-6 md:p-7 border-t-4 border-t-neon-cyan h-full">
                            <div className="flex items-center justify-between mb-4 sm:mb-5">
                                <h3 className="text-xl sm:text-2xl md:text-3xl font-black font-orbitron text-neon-cyan tracking-wider">
                                    ONLINE OPERATIVES
                                </h3>
                                <div className="flex items-center gap-2 bg-gray-900/50 px-3 py-1.5 rounded-full border border-green-500/30">
                                    <div className="relative">
                                        <div className="w-2.5 h-2.5 bg-green-500 rounded-full"></div>
                                        <div className="absolute inset-0 w-2.5 h-2.5 bg-green-500 rounded-full animate-ping"></div>
                                    </div>
                                    <span className="text-sm sm:text-base text-green-400 font-bold">{onlinePlayers.length}</span>
                                </div>
                            </div>

                            {onlinePlayers.length === 0 ? (
                                <div className="text-center py-12 sm:py-14 md:py-16 text-gray-500 relative overflow-hidden">
                                    {/* Radar Animation */}
                                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                                        <div className="w-64 h-64 border border-neon-cyan/30 rounded-full relative animate-pulse">
                                            <div className="absolute inset-0 border border-neon-cyan/20 rounded-full scale-75"></div>
                                            <div className="absolute inset-0 border border-neon-cyan/10 rounded-full scale-50"></div>
                                            <div className="absolute top-1/2 left-1/2 w-full h-0.5 bg-gradient-to-r from-transparent to-neon-cyan/50 origin-left animate-spin-slow"></div>
                                        </div>
                                    </div>

                                    <div className="relative z-10">
                                        <div className="text-5xl sm:text-6xl mb-4 opacity-50 animate-bounce-slow">📡</div>
                                        <p className="text-base sm:text-lg font-bold text-gray-400 mb-2 font-orbitron tracking-wide">SCANNING FOR SIGNALS...</p>
                                        <p className="text-sm sm:text-base text-gray-500 mb-6">No other operatives detected in this sector.</p>
                                        <div className="inline-block bg-neon-yellow/10 border border-neon-yellow/30 px-4 py-2 rounded text-neon-yellow text-sm font-bold animate-pulse">
                                            💡 TIP: Train in Practice Mode while waiting
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-3 max-h-[420px] sm:max-h-[470px] md:max-h-[520px] overflow-y-auto scrollbar-thin pr-2">
                                    {onlinePlayers.map((player, index) => (
                                        <div
                                            key={player.userId}
                                            className="flex items-center justify-between p-3 sm:p-4 bg-gradient-to-r from-gray-900/50 to-gray-900/30 border border-gray-800 rounded-lg hover:border-neon-cyan hover:shadow-lg hover:shadow-neon-cyan/20 transition-all duration-300 gap-3 sm:gap-4 group animate-fade-in"
                                            style={{ animationDelay: `${index * 50}ms` }}
                                        >
                                            <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                                                <div className="relative">
                                                    <UserAvatar
                                                        username={player.username}
                                                        avatarStyle={player.avatarStyle}
                                                        size="md"
                                                        className="border-2 border-neon-cyan flex-shrink-0 group-hover:border-neon-magenta transition-colors duration-300"
                                                    />
                                                    <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-900"></div>
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="font-bold text-white text-sm sm:text-base md:text-lg truncate group-hover:text-neon-cyan transition-colors">
                                                        {player.username}
                                                    </div>
                                                    <div className="text-xs sm:text-sm text-gray-400 truncate flex items-center gap-2">
                                                        <span className="text-neon-magenta">{player.guardianClass}</span>
                                                        <span>•</span>
                                                        <span>Lvl {player.level}</span>
                                                        <span>•</span>
                                                        <span className="text-neon-yellow">{player.rating}</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <button
                                                onClick={() => handleSendChallenge(player)}
                                                disabled={sentChallenges.has(player.userId)}
                                                className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-lg font-bold text-xs sm:text-sm transition-all duration-300 touch-target flex-shrink-0 ${sentChallenges.has(player.userId)
                                                    ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                                                    : 'bg-gradient-to-r from-neon-magenta to-pink-500 text-white hover:from-pink-500 hover:to-neon-magenta shadow-lg shadow-neon-magenta/30 hover:shadow-neon-magenta/50 hover:scale-105'
                                                    }`}
                                            >
                                                {sentChallenges.has(player.userId) ? '✓ SENT' : '⚔️ CHALLENGE'}
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Stats Section - Enhanced with Win Rate */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent"></div>
                        <span className="text-neon-cyan text-xs font-orbitron tracking-wider">COMBAT STATISTICS</span>
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent"></div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
                        <div className="cyber-card p-3 sm:p-4 md:p-5 text-center border-l-4 border-l-green-500 group hover:scale-105 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/20">
                            <div className="text-xs sm:text-sm text-gray-400 mb-2 font-orbitron tracking-wide">VICTORIES</div>
                            <div className="text-2xl sm:text-3xl md:text-4xl font-black text-green-400 group-hover:text-green-300 transition-colors">
                                {userData?.wins || 0}
                            </div>
                            <div className="text-[10px] text-green-600 mt-1">🏆</div>
                        </div>

                        <div className="cyber-card p-3 sm:p-4 md:p-5 text-center border-l-4 border-l-red-500 group hover:scale-105 transition-all duration-300 hover:shadow-lg hover:shadow-red-500/20">
                            <div className="text-xs sm:text-sm text-gray-400 mb-2 font-orbitron tracking-wide">DEFEATS</div>
                            <div className="text-2xl sm:text-3xl md:text-4xl font-black text-red-400 group-hover:text-red-300 transition-colors">
                                {userData?.losses || 0}
                            </div>
                            <div className="text-[10px] text-red-600 mt-1">💀</div>
                        </div>

                        <div className="cyber-card p-3 sm:p-4 md:p-5 text-center border-l-4 border-l-blue-500 group hover:scale-105 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/20">
                            <div className="text-xs sm:text-sm text-gray-400 mb-2 font-orbitron tracking-wide">WIN RATE</div>
                            <div className="text-2xl sm:text-3xl md:text-4xl font-black text-blue-400 group-hover:text-blue-300 transition-colors">
                                {winRate}%
                            </div>
                            <div className="text-[10px] text-blue-600 mt-1">📊</div>
                        </div>

                        <div
                            className="cyber-card p-3 sm:p-4 md:p-5 text-center border-l-4 border-l-neon-cyan cursor-pointer group hover:scale-105 transition-all duration-300 hover:shadow-lg hover:shadow-neon-cyan/30 touch-target"
                            onClick={() => setShowRatingModal(true)}
                        >
                            <div className="text-xs sm:text-sm text-gray-400 mb-2 font-orbitron tracking-wide">RATING</div>
                            <div className="text-2xl sm:text-3xl md:text-4xl font-black text-neon-cyan group-hover:text-cyan-300 transition-colors">
                                {userData?.rating || 1000}
                            </div>
                            <div className="text-[10px] text-neon-cyan mt-1">⭐</div>
                        </div>

                        <div
                            className="cyber-card p-3 sm:p-4 md:p-5 text-center border-l-4 border-l-neon-magenta cursor-pointer group hover:scale-105 transition-all duration-300 hover:shadow-lg hover:shadow-neon-magenta/30 touch-target"
                            onClick={() => setShowLevelModal(true)}
                        >
                            <div className="text-xs sm:text-sm text-gray-400 mb-2 font-orbitron tracking-wide">RANK</div>
                            <div className="text-base sm:text-xl md:text-2xl font-black text-neon-magenta group-hover:text-pink-300 transition-colors truncate">
                                {currentRank?.name || 'ROOKIE'}
                            </div>
                            <div className="text-[10px] text-neon-magenta mt-1">🎖️</div>
                        </div>
                    </div>
                </div>

                <Modal
                    isOpen={modal.isOpen}
                    onClose={() => setModal({ ...modal, isOpen: false })}
                    title={modal.title}
                    message={modal.message}
                    type={modal.type}
                />

                {userData && (
                    <LevelDetailsModal
                        isOpen={showLevelModal}
                        onClose={() => setShowLevelModal(false)}
                        stats={{ ...userData, level: calculatedLevel }}
                        rank={currentRank}
                        progress={levelProgress}
                    />
                )}

                {userData && (
                    <RatingDetailsModal
                        isOpen={showRatingModal}
                        onClose={() => setShowRatingModal(false)}
                        stats={userData}
                    />
                )}

                {/* Battle Rewards Preview - Show before accepting OR sending challenge */}
                {showRewardsPreview && userData && (
                    <BattleRewardsPreview
                        rewardPreview={getBattleRewardPreview(
                            userData.rating || 1000,
                            pendingChallenge ? (pendingChallenge.from.rating || 1000) : (pendingChallengePlayer?.rating || 1000),
                            calculatedLevel
                        )}
                        playerRating={userData.rating || 1000}
                        opponentRating={pendingChallenge ? (pendingChallenge.from.rating || 1000) : (pendingChallengePlayer?.rating || 1000)}
                        isMultiplayer={true}
                        onStart={pendingChallenge ? confirmAcceptChallenge : confirmSendChallenge}
                        onCancel={() => {
                            setShowRewardsPreview(false);
                            setPendingChallenge(null);
                            setPendingChallengePlayer(null);
                        }}
                    />
                )}
            </div>
        </div>
    );
}
