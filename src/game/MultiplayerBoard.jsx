import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { listenToBattle, submitMove, setPlayerReady, setBattlePresence } from '../services/multiplayerService';
import { PREMIUM_AVATARS } from '../services/profileService';
import { BattleBoard } from './Board';
import { useToast } from '../context/ToastContext';

// Helper to construct avatar URL using same logic as UserAvatar
const getAvatarUrl = (username, avatarStyle) => {
    const premiumAvatar = PREMIUM_AVATARS.find(pa => pa.id === avatarStyle);
    if (premiumAvatar) return premiumAvatar.src;

    const getAvatarConfig = (style) => {
        switch (style) {
            case 'set6': return { set: 'set1', bg: 'bg2' };
            case 'set7': return { set: 'set2', bg: 'bg2' };
            case 'set8': return { set: 'set3', bg: 'bg2' };
            default: return { set: style || 'set1', bg: 'bg1' };
        }
    };
    const config = getAvatarConfig(avatarStyle);
    return `https://robohash.org/${username}-${config.set}?set=${config.set}&bgset=${config.bg}&size=200x200`;
};

export default function MultiplayerBoard() {
    const { battleId } = useParams();
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const { error: toastError } = useToast();
    const [battleState, setBattleState] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!battleId || !currentUser) return;

        // Listen to battle updates
        const unsubscribe = listenToBattle(battleId, (data) => {
            if (data) {
                setBattleState(data);

                // Verify participation
                if (data.player1.userId !== currentUser.uid && data.player2.userId !== currentUser.uid) {
                    setError('You are not a participant in this battle.');
                    setTimeout(() => navigate('/lobby'), 3000);
                }
            } else {
                // Battle doesn't exist or was removed
                const errorMsg = 'Battle not found or ended.';
                setError(errorMsg);
                toastError(errorMsg);
                setTimeout(() => navigate('/lobby'), 3000);
            }
            setLoading(false);
        });

        // Mark player as ready when joining
        setPlayerReady(battleId, currentUser.uid).catch(err => {
            console.error('Error setting ready:', err);
            const errorMsg = 'Failed to join battle properly.';
            setError(errorMsg);
            toastError(errorMsg);
        });

        // Set presence
        setBattlePresence(battleId, currentUser.uid);

        return () => {
            unsubscribe();
            // Presence is handled by onDisconnect, but we could manually set it to false here if we wanted
            // However, navigating away doesn't necessarily mean "disconnected" in the same way as closing the tab
            // So we rely on onDisconnect for "unexpected" drops, or maybe we should set it false on unmount?
            // Let's leave it to onDisconnect for now to avoid flickering on navigation.
        };
    }, [battleId, currentUser, navigate]);

    const handleMove = async (move) => {
        if (!battleState || !currentUser) return;

        // Check if it's our turn
        const playerKey = battleState.player1.userId === currentUser.uid ? 'player1' : 'player2';
        if (battleState.currentTurn !== playerKey) return;

        try {
            await submitMove(battleId, currentUser.uid, move);
        } catch (error) {
            console.error('Error submitting move:', error);
            const errorMsg = 'Failed to submit move. Please try again.';
            setError(errorMsg);
            toastError(errorMsg);
            setTimeout(() => setError(null), 3000);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black flex flex-col items-center justify-center text-neon-cyan font-orbitron">
                <div className="text-4xl animate-pulse mb-4">CONNECTING TO BATTLEFIELD</div>
                <div className="w-64 h-2 bg-gray-800 rounded overflow-hidden">
                    <div className="h-full bg-neon-cyan animate-progress"></div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center text-red-500 font-orbitron text-xl">
                <div className="text-center">
                    <div className="text-4xl mb-4">⚠️ ERROR</div>
                    <p>{error}</p>
                    <button
                        onClick={() => navigate('/lobby')}
                        className="mt-8 px-6 py-2 bg-red-900/50 border border-red-500 text-white rounded hover:bg-red-800 transition-colors"
                    >
                        RETURN TO BASE
                    </button>
                </div>
            </div>
        );
    }

    if (!battleState) return null;

    const playerID = battleState.player1.userId === currentUser.uid ? '0' : '1';

    const G = {
        players: {
            '0': {
                guardian: {
                    ...battleState.player1,
                    userId: battleState.player1.userId,
                    hp: battleState.player1.hp || 100,
                    maxHp: battleState.player1.maxHp || 100,
                    energy: battleState.player1.energy || 5,
                    maxEnergy: battleState.player1.maxEnergy || 10,
                    guardianClass: battleState.player1.guardianClass || 'Warrior',
                    avatarStyle: battleState.player1.avatarStyle || 'set1',
                    username: battleState.player1.username || 'Player 1',
                    name: battleState.player1.username || 'Player 1',
                    potions: battleState.player1.potions || 3,
                    image: getAvatarUrl(battleState.player1.username || 'player1', battleState.player1.avatarStyle || 'set1')
                }
            },
            '1': {
                guardian: {
                    ...battleState.player2,
                    userId: battleState.player2.userId,
                    hp: battleState.player2.hp || 100,
                    maxHp: battleState.player2.maxHp || 100,
                    energy: battleState.player2.energy || 5,
                    maxEnergy: battleState.player2.maxEnergy || 10,
                    guardianClass: battleState.player2.guardianClass || 'Warrior',
                    avatarStyle: battleState.player2.avatarStyle || 'set1',
                    username: battleState.player2.username || 'Player 2',
                    name: battleState.player2.username || 'Player 2',
                    potions: battleState.player2.potions || 3,
                    image: getAvatarUrl(battleState.player2.username || 'player2', battleState.player2.avatarStyle || 'set1')
                }
            }
        },
        battleLog: battleState.battleLog || []
    };

    const ctx = {
        currentPlayer: battleState.currentTurn === 'player1' ? '0' : '1',
        gameover: battleState.winner ? { winner: battleState.winner === battleState.player1.userId ? '0' : '1' } : null,
        turn: 1,
    };

    const moves = {
        attackOpponent: () => handleMove({ type: 'attack' }),
        specialAttack: () => handleMove({ type: 'special' }),
        heal: () => handleMove({ type: 'heal' }),
        defend: () => handleMove({ type: 'defend' })
    };

    return (
        <>
            {battleState && (
                (battleState.player1.userId === currentUser.uid && battleState.player2.connected === false) ||
                (battleState.player2.userId === currentUser.uid && battleState.player1.connected === false)
            ) && (
                    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[60] bg-yellow-900/80 text-yellow-200 px-4 py-2 rounded border border-yellow-500 animate-pulse font-orbitron text-sm">
                        ⚠️ OPPONENT SIGNAL LOST - RECONNECTING...
                    </div>
                )}
            <BattleBoard
                G={G}
                ctx={ctx}
                moves={moves}
                playerID={playerID}
                battleId={battleId}
                isActive={ctx.currentPlayer === playerID}
                isMultiplayer={true}
            />
        </>
    );
}
