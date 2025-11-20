import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { recordGameResult } from '../services/gameService';
import { endBattle } from '../services/multiplayerService';
import { useNavigate } from 'react-router-dom';
import UserAvatar from '../components/UserAvatar';
import { useToast } from '../context/ToastContext';
import { CLASS_CONFIG } from '../config/guardianClasses';

export const BattleBoard = ({ ctx, G, moves, playerID, battleId, isMultiplayer }) => {
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const { success, error: toastError, info } = useToast();
    const [winner, setWinner] = useState(null);
    const [reward, setReward] = useState(0);
    const [isAttacking, setIsAttacking] = useState(false);
    const [gameRecorded, setGameRecorded] = useState(false);
    const [damageNumbers, setDamageNumbers] = useState([]);
    const [prevHp, setPrevHp] = useState({ my: null, opp: null });
    const [screenShake, setScreenShake] = useState(false);
    const [rewardsData, setRewardsData] = useState(null);

    const isMyTurn = playerID === ctx.currentPlayer;
    const opponentID = playerID === '0' ? '1' : '0';

    const myGuardian = G.players[playerID]?.guardian;
    const opponentGuardian = G.players[opponentID]?.guardian;

    // Initialize prevHp
    useEffect(() => {
        if (myGuardian && opponentGuardian && prevHp.my === null) {
            setPrevHp({ my: myGuardian.hp, opp: opponentGuardian.hp });
        }
    }, [myGuardian, opponentGuardian, prevHp.my]);

    // Detect damage and show numbers
    useEffect(() => {
        if (!myGuardian || !opponentGuardian || prevHp.my === null) return;

        if (myGuardian.hp < prevHp.my) {
            addDamageNumber(prevHp.my - myGuardian.hp, 'player');
            triggerScreenShake();
        }
        if (opponentGuardian.hp < prevHp.opp) {
            addDamageNumber(prevHp.opp - opponentGuardian.hp, 'opponent');
            // Small shake for opponent damage too
        }

        // Detect healing
        if (myGuardian.hp > prevHp.my) {
            addDamageNumber(myGuardian.hp - prevHp.my, 'player', true);
        }

        setPrevHp({ my: myGuardian.hp, opp: opponentGuardian.hp });
    }, [myGuardian?.hp, opponentGuardian?.hp]);

    const triggerScreenShake = () => {
        setScreenShake(true);
        setTimeout(() => setScreenShake(false), 500);
    };

    const addDamageNumber = (amount, target, isHeal = false, isCrit = false) => {
        const id = Date.now() + Math.random();
        setDamageNumbers(prev => [...prev, { id, amount, target, isHeal, isCrit }]);
        setTimeout(() => {
            setDamageNumbers(prev => prev.filter(n => n.id !== id));
        }, 1000);
    };

    useEffect(() => {
        if (ctx.gameover && !gameRecorded) {
            const isWinner = ctx.gameover.winner === playerID;
            setWinner(ctx.gameover.winner);
            setGameRecorded(true);

            // Calculate reward: +100 for win, -50 for loss
            const earnedReward = isWinner ? 100 : -50;
            setReward(earnedReward);

            if (currentUser) {
                const result = isWinner ? 'win' : 'loss';
                const myGuardian = G.players[playerID]?.guardian;
                const guardianClass = myGuardian?.guardianClass;
                const isPerfectGame = isWinner && myGuardian && myGuardian.hp === myGuardian.maxHp;

                // For multiplayer, get opponent's rating for ELO calculation
                if (isMultiplayer && G.players) {
                    const opponentID = playerID === '0' ? '1' : '0';
                    const opponentGuardian = G.players[opponentID]?.guardian;
                    const opponentRating = opponentGuardian?.rating || 1000;

                    // Record game and capture rewards data
                    recordGameResult(currentUser.uid, result, earnedReward, isPerfectGame, opponentRating, true, guardianClass)
                        .then(rewards => {
                            if (rewards) {
                                setRewardsData(rewards);
                            }
                        })
                        .catch(err => {
                            console.error("Failed to record game result:", err);
                            toastError("Failed to save game progress");
                        });
                } else {
                    // Practice mode - pass guardian class and practice flag
                    const difficulty = new URLSearchParams(window.location.search).get('difficulty') || 'medium';
                    recordGameResult(currentUser.uid, result, earnedReward, isPerfectGame, null, false, guardianClass, true, difficulty)
                        .then(rewards => {
                            if (rewards) {
                                setRewardsData(rewards);
                            }
                        })
                        .catch(err => {
                            console.error("Failed to record practice result:", err);
                        });
                }
            }

            // For multiplayer games, end the battle in Firebase
            if (isMultiplayer && battleId && ctx.gameover.winner) {
                const opponentID = playerID === '0' ? '1' : '0';
                const winnerId = ctx.gameover.winner === playerID ? currentUser.uid : G.players[opponentID]?.guardian?.userId;

                if (winnerId) {
                    endBattle(battleId, winnerId).catch(err => {
                        console.error('Failed to end battle:', err);
                    });
                }
            }
        }
    }, [ctx.gameover, playerID, currentUser, gameRecorded, isMultiplayer, battleId, G]);

    const handleAttack = () => {
        if (isMyTurn && !ctx.gameover) {
            setIsAttacking(true);
            setTimeout(() => setIsAttacking(false), 300);
            moves.attackOpponent();
        }
    };

    const handleSpecialAttack = () => {
        const energyCost = myGuardian.guardianClass === 'Mage' ? 20 : 30;
        if (isMyTurn && !ctx.gameover && myGuardian.energy >= energyCost) {
            setIsAttacking(true);
            setTimeout(() => setIsAttacking(false), 300);
            moves.specialAttack();
        }
    };

    const handleDefend = () => {
        if (isMyTurn && !ctx.gameover) {
            moves.defend();
        }
    };

    const handleHeal = () => {
        if (isMyTurn && !ctx.gameover && myGuardian.potions > 0) {
            moves.heal();
        }
    };

    const handleSurrender = async () => {
        if (!currentUser) return;

        // Confirm surrender
        if (!window.confirm('Are you sure you want to surrender? This will count as a loss.')) {
            return;
        }

        // For multiplayer games, end the battle properly
        if (isMultiplayer && battleId) {
            const opponentID = playerID === '0' ? '1' : '0';
            const winnerId = G.players[opponentID]?.guardian?.userId;

            if (winnerId) {
                // Record the loss before ending battle
                await recordGameResult(currentUser.uid, 'loss', -50, false, G.players[opponentID]?.guardian?.rating || 1000, true)
                    .catch(err => console.error("Failed to record surrender loss:", err));

                // End the battle with opponent as winner
                await endBattle(battleId, winnerId).catch(err => {
                    console.error('Failed to end battle:', err);
                    toastError('Failed to end battle cleanly');
                });
            }
        } else {
            // Practice mode - just record the loss
            await recordGameResult(currentUser.uid, 'loss', -50)
                .catch(err => console.error("Failed to record practice surrender:", err));
        }

        info('YOU SURRENDERED');
        // Navigate back to lobby
        navigate('/lobby');
    };

    if (!myGuardian || !opponentGuardian) return <div className="flex items-center justify-center h-screen text-neon-cyan font-orbitron animate-pulse bg-black">INITIALIZING BATTLE PROTOCOLS...</div>;

    return (
        <div className={`flex flex-col w-full h-screen bg-black font-rajdhani relative overflow-hidden ${screenShake ? 'animate-shake' : ''}`}>
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black opacity-90 z-10"></div>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,243,255,0.1)_0%,transparent_70%)] z-10"></div>
                {/* Grid Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(0,243,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(0,243,255,0.03)_1px,transparent_1px)] bg-[size:30px_30px] z-10 pointer-events-none"></div>
                {/* Scanline Overlay */}
                <div className="absolute inset-0 bg-[linear-gradient(0deg,transparent_50%,rgba(0,243,255,0.02)_50%)] bg-[length:100%_4px] z-20 pointer-events-none animate-scan-lines"></div>
            </div>

            {/* Top Bar: Battle Info & System Controls */}
            <div className="absolute top-0 left-0 right-0 p-4 z-50 flex justify-between items-start pointer-events-none">
                <div className="pointer-events-auto flex flex-col">
                    <div className="text-[10px] text-gray-500 font-mono">BATTLE ID: {battleId ? battleId.slice(0, 8) : 'LOCAL'}</div>
                    <div className="text-xs text-neon-cyan font-orbitron tracking-widest mt-1">
                        TURN {ctx.turn} // {isMyTurn ? 'YOUR COMMAND' : 'ENEMY PHASE'}
                    </div>
                </div>

                <div className="pointer-events-auto flex gap-2">
                    <button
                        onClick={handleSurrender}
                        disabled={ctx.gameover}
                        className="px-3 py-1 border border-red-900/50 text-red-500 bg-black/50 backdrop-blur text-[10px] font-bold uppercase tracking-widest hover:bg-red-900/20 rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        SURRENDER
                    </button>
                </div>
            </div>

            {/* Damage Numbers Container */}
            <div className="absolute inset-0 z-40 pointer-events-none overflow-hidden">
                {damageNumbers.map(dn => (
                    <div
                        key={dn.id}
                        className={`absolute text-4xl md:text-7xl font-black font-orbitron animate-float-up
                            ${dn.target === 'player' ? 'bottom-1/3 left-1/2 -translate-x-1/2' : 'top-1/4 left-1/2 -translate-x-1/2'}
                            ${dn.isHeal ? 'text-green-400' : dn.isCrit ? 'text-yellow-400' : 'text-red-500'}
                        `}
                        style={{
                            textShadow: dn.isCrit ? '0 0 30px #fbbf24' : dn.isHeal ? '0 0 20px #4ade80' : '0 0 20px #ef4444',
                            animationDuration: '0.8s'
                        }}
                    >
                        {dn.isHeal ? '+' : '-'}{dn.amount}{dn.isCrit ? ' CRIT!' : ''}
                    </div>
                ))}
            </div>

            {/* MAIN BATTLEFIELD LAYOUT */}
            <div className="relative z-20 flex-1 flex flex-col md:flex-row md:items-center md:justify-between p-4 md:p-12 lg:p-20">

                {/* OPPONENT SECTION (Top on Mobile, Right on Desktop) */}
                <div className="flex-1 flex flex-col items-center md:items-end justify-center md:order-2 mb-4 md:mb-0">
                    <div className={`relative transition-transform duration-300 ${isAttacking ? 'scale-95 opacity-80' : 'scale-100'}`}>
                        <div className="w-24 h-24 md:w-48 md:h-48 rounded-full border-2 border-red-500/30 overflow-hidden bg-black shadow-[0_0_20px_rgba(220,38,38,0.2)] relative group">
                            <UserAvatar
                                username={opponentGuardian.username}
                                avatarStyle={opponentGuardian.avatarStyle}
                                size="lg"
                                className="w-full h-full opacity-80 group-hover:opacity-100 transition-opacity"
                            />
                            {/* Hit flash overlay */}
                            <div className={`absolute inset-0 bg-red-500 mix-blend-overlay transition-opacity duration-100 ${isAttacking ? 'opacity-50' : 'opacity-0'}`}></div>
                        </div>
                        {opponentGuardian.defending && (
                            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-blue-900/80 text-blue-200 text-[10px] md:text-xs px-3 py-1 rounded border border-blue-500/50 backdrop-blur shadow-lg">
                                DEFENDING
                            </div>
                        )}
                    </div>

                    {/* Opponent Stats */}
                    <div className="w-full max-w-xs mt-4 md:text-right">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-red-500 font-bold font-orbitron text-sm md:text-xl">{opponentGuardian.name}</span>
                            <span className="text-gray-400 font-mono text-xs md:text-sm">{opponentGuardian.hp} / {opponentGuardian.maxHp} HP</span>
                        </div>
                        <div className="w-full h-2 md:h-3 bg-gray-900 rounded-full overflow-hidden border border-gray-800">
                            <div
                                className="h-full bg-gradient-to-r from-red-900 to-red-500 transition-all duration-500"
                                style={{ width: `${Math.max(0, (opponentGuardian.hp / opponentGuardian.maxHp) * 100)}%` }}
                            ></div>
                        </div>
                    </div>
                </div>

                {/* VS Divider (Visible on Mobile now too, but smaller) */}
                <div className="flex flex-col items-center justify-center mx-2 md:mx-8 md:order-1.5 opacity-50 scale-75 md:scale-100 my-2 md:my-0">
                    <div className="h-8 md:h-20 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
                    <div className="font-black font-orbitron text-2xl md:text-4xl text-white/20 my-2 md:my-4">VS</div>
                    <div className="h-8 md:h-20 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
                </div>

                {/* PLAYER SECTION (Bottom on Mobile, Left on Desktop) */}
                <div className="flex-1 flex flex-col items-center md:items-start justify-center md:order-1 mt-4 md:mt-0">
                    <div className="w-full max-w-xs md:max-w-md">
                        <div className="flex items-end justify-between mb-2">
                            <div className="flex items-center gap-3 md:gap-4">
                                <div className="w-12 h-12 md:w-20 md:h-20 rounded-full border border-neon-cyan/50 overflow-hidden bg-black shadow-[0_0_15px_rgba(0,243,255,0.2)]">
                                    <UserAvatar
                                        username={myGuardian.username}
                                        avatarStyle={myGuardian.avatarStyle}
                                        size="md"
                                        className="w-full h-full"
                                    />
                                </div>
                                <div>
                                    <div className="text-neon-cyan font-bold font-orbitron tracking-wide text-sm md:text-xl">{myGuardian.name}</div>
                                    <div className="text-[10px] md:text-xs text-gray-400 uppercase tracking-wider">{myGuardian.guardianClass}</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl md:text-4xl font-bold text-white font-mono leading-none">{myGuardian.hp}</div>
                                <div className="text-[10px] text-gray-500 font-bold">HP</div>
                            </div>
                        </div>

                        {/* Player HP Bar */}
                        <div className="w-full h-3 md:h-4 bg-gray-900 rounded-sm overflow-hidden border border-gray-800 relative mb-2">
                            <div
                                className="h-full bg-gradient-to-r from-cyan-900 to-neon-cyan transition-all duration-300 shadow-[0_0_15px_rgba(0,243,255,0.3)]"
                                style={{ width: `${Math.max(0, (myGuardian.hp / myGuardian.maxHp) * 100)}%` }}
                            ></div>
                        </div>

                        {/* Player Energy Bar */}
                        <div className="flex items-center gap-2 mb-4">
                            <div className="flex-1 h-1.5 md:h-2 bg-gray-900 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400 transition-all duration-300"
                                    style={{ width: `${Math.max(0, (myGuardian.energy / myGuardian.maxEnergy) * 100)}%` }}
                                ></div>
                            </div>
                            <div className="text-[10px] md:text-xs text-yellow-500 font-mono whitespace-nowrap">{myGuardian.energy} / {myGuardian.maxEnergy} EN</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* CONTROLS SECTION (Bottom Fixed) */}
            <div className="relative z-30 p-4 pb-8 md:pb-10 bg-gradient-to-t from-black via-black/95 to-transparent">
                <div className="max-w-4xl mx-auto">
                    {/* Turn Indicator */}
                    <div className={`text-center text-xs md:text-sm font-bold tracking-[0.3em] mb-4 transition-colors duration-300 ${isMyTurn ? 'text-neon-cyan animate-pulse' : 'text-gray-600'}`}>
                        {isMyTurn ? '>>> SYSTEM READY // AWAITING INPUT <<<' : '>>> OPPONENT ANALYZING <<<'}
                    </div>

                    {/* Controls Grid */}
                    <div className="grid grid-cols-4 gap-2 md:gap-4 h-16 md:h-24">
                        {/* Attack Button (Large) */}
                        <button
                            onClick={handleAttack}
                            disabled={!isMyTurn || ctx.gameover}
                            className={`col-span-2 h-full relative overflow-hidden rounded-sm border transition-all duration-200 active:scale-95 group
                                ${isMyTurn
                                    ? 'bg-neon-cyan/10 border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-black shadow-[0_0_15px_rgba(0,243,255,0.2)]'
                                    : 'bg-gray-900/50 border-gray-800 text-gray-600 cursor-not-allowed'}
                            `}
                        >
                            <div className="font-orbitron font-bold text-lg md:text-2xl tracking-widest group-hover:scale-105 transition-transform">ATTACK</div>
                            <div className="text-[9px] md:text-xs opacity-70">BASIC STRIKE</div>
                        </button>

                        {/* Special Button */}
                        <button
                            onClick={handleSpecialAttack}
                            disabled={!isMyTurn || ctx.gameover || myGuardian.energy < (CLASS_CONFIG[myGuardian.guardianClass]?.specialAbility.energyCost || 30)}
                            className={`col-span-1 h-full relative overflow-hidden rounded-sm border transition-all duration-200 active:scale-95 group
                                ${isMyTurn && myGuardian.energy >= (CLASS_CONFIG[myGuardian.guardianClass]?.specialAbility.energyCost || 30)
                                    ? 'bg-neon-magenta/10 border-neon-magenta text-neon-magenta hover:bg-neon-magenta hover:text-black shadow-[0_0_15px_rgba(255,0,255,0.2)]'
                                    : 'bg-gray-900/50 border-gray-800 text-gray-600 cursor-not-allowed'}
                            `}
                        >
                            <div className="font-orbitron font-bold text-xs md:text-sm group-hover:scale-105 transition-transform break-words px-1">
                                {CLASS_CONFIG[myGuardian.guardianClass]?.specialAbility.name || 'SPECIAL'}
                            </div>
                            <div className="text-[8px] md:text-[10px] opacity-70">
                                -{CLASS_CONFIG[myGuardian.guardianClass]?.specialAbility.energyCost || 30} EN
                            </div>
                        </button>

                        {/* Utility Buttons (Stacked) */}
                        <div className="col-span-1 flex flex-col gap-1 md:gap-2 h-full">
                            <button
                                onClick={handleDefend}
                                disabled={!isMyTurn || ctx.gameover}
                                className={`flex-1 rounded-sm border flex items-center justify-center transition-all active:scale-95 hover:brightness-110
                                    ${isMyTurn ? 'border-blue-500/50 bg-blue-900/20 text-blue-400 hover:bg-blue-500/20' : 'border-gray-800 bg-gray-900/30 text-gray-600'}
                                `}
                            >
                                <span className="text-xs md:text-sm font-bold">DEFEND</span>
                            </button>
                            <button
                                onClick={handleHeal}
                                disabled={!isMyTurn || ctx.gameover || myGuardian.potions <= 0}
                                className={`flex-1 rounded-sm border flex items-center justify-center transition-all active:scale-95 hover:brightness-110
                                    ${isMyTurn && myGuardian.potions > 0 ? 'border-green-500/50 bg-green-900/20 text-green-400 hover:bg-green-500/20' : 'border-gray-800 bg-gray-900/30 text-gray-600'}
                                `}
                            >
                                <span className="text-xs md:text-sm font-bold mr-1">HEAL</span>
                                <span className="text-[9px] bg-gray-800 px-1.5 py-0.5 rounded text-white">{myGuardian.potions}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Game Over Modal */}
            {winner && (
                <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md animate-fade-in p-4">
                    <div className="w-full max-w-sm md:max-w-lg border border-neon-cyan bg-black p-6 md:p-8 relative overflow-hidden shadow-[0_0_50px_rgba(0,243,255,0.2)]">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neon-cyan to-transparent"></div>

                        <h2 className={`text-5xl md:text-6xl font-black font-orbitron text-center mb-2 ${winner === playerID ? 'text-neon-cyan' : 'text-red-500'}`}>
                            {winner === playerID ? 'VICTORY' : 'DEFEAT'}
                        </h2>

                        <p className="text-center text-gray-400 font-mono text-sm md:text-base mb-6">
                            {winner === playerID ? 'TARGET ELIMINATED // MISSION ACCOMPLISHED' : 'CRITICAL FAILURE // SYSTEM DESTROYED'}
                        </p>

                        {/* Rewards Section */}
                        <div className="space-y-3 mb-6">
                            {/* Coins */}
                            <div className={`flex items-center justify-between p-3 border ${reward > 0 ? 'border-green-900/50 bg-green-900/10' : 'border-red-900/50 bg-red-900/10'} rounded`}>
                                <div className="flex items-center gap-2">
                                    <span className="text-2xl">💰</span>
                                    <span className="text-sm text-gray-400 uppercase tracking-wider">Coins</span>
                                </div>
                                <div className={`text-2xl md:text-3xl font-bold font-mono ${reward > 0 ? 'text-green-400' : 'text-red-400'}`}>
                                    {reward > 0 ? '+' : ''}{reward}
                                </div>
                            </div>

                            {/* XP */}
                            {rewardsData && rewardsData.xpGain > 0 && (
                                <div className="flex items-center justify-between p-3 border border-blue-900/50 bg-blue-900/10 rounded">
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">⭐</span>
                                        <span className="text-sm text-gray-400 uppercase tracking-wider">Experience</span>
                                    </div>
                                    <div className="text-2xl md:text-3xl font-bold font-mono text-blue-400">
                                        +{rewardsData.xpGain} XP
                                    </div>
                                </div>
                            )}

                            {/* Rating Change (Multiplayer) */}
                            {rewardsData && isMultiplayer && rewardsData.ratingChange !== undefined && (
                                <div className={`flex items-center justify-between p-3 border rounded ${rewardsData.ratingChange >= 0
                                    ? 'border-cyan-900/50 bg-cyan-900/10'
                                    : 'border-orange-900/50 bg-orange-900/10'
                                    }`}>
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">📊</span>
                                        <span className="text-sm text-gray-400 uppercase tracking-wider">Rating</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className={`text-2xl md:text-3xl font-bold font-mono ${rewardsData.ratingChange >= 0 ? 'text-cyan-400' : 'text-orange-400'
                                            }`}>
                                            {rewardsData.ratingChange >= 0 ? '+' : ''}{rewardsData.ratingChange}
                                        </div>
                                        <div className="text-xs text-gray-500 font-mono">
                                            ({rewardsData.newRating})
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Level Up */}
                            {rewardsData && rewardsData.levelUp && (
                                <div className="p-3 border border-neon-yellow/50 bg-neon-yellow/10 rounded animate-pulse">
                                    <div className="flex items-center justify-center gap-3">
                                        <span className="text-3xl">🎉</span>
                                        <div>
                                            <div className="text-lg font-bold text-neon-yellow font-orbitron">LEVEL UP!</div>
                                            <div className="text-sm text-gray-400">You reached Level {rewardsData.newLevel}</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Achievements */}
                            {rewardsData && rewardsData.newAchievements && rewardsData.newAchievements.length > 0 && (
                                <div className="p-3 border border-purple-900/50 bg-purple-900/10 rounded">
                                    <div className="text-xs text-purple-400 font-bold uppercase tracking-widest mb-2">New Achievements</div>
                                    <div className="flex flex-wrap gap-2">
                                        {rewardsData.newAchievements.map((achievement, idx) => (
                                            <div key={idx} className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded border border-purple-800/50">
                                                <span>{achievement.icon}</span>
                                                <span className="text-xs text-purple-300">{achievement.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            onClick={() => navigate('/lobby')}
                            className="w-full py-4 bg-neon-cyan text-black font-bold font-orbitron tracking-widest hover:bg-white transition-colors text-lg"
                        >
                            RETURN TO LOBBY
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
