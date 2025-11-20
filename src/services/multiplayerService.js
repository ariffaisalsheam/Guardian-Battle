import { rtdb, db } from '../firebase';
import { ref, set, push, get, onValue, update, remove, onDisconnect, serverTimestamp } from 'firebase/database';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { getUserData } from './marketplaceService';
import { CLASS_CONFIG } from '../config/guardianClasses';

// ==================== ONLINE PRESENCE SYSTEM ====================

export const setOnlineStatus = async (userId, userData) => {
    try {
        const onlineRef = ref(rtdb, `online/${userId}`);
        await set(onlineRef, {
            username: userData.username || 'Player',
            rating: userData.rating || 1000,
            guardianClass: userData.guardianClass || 'Warrior',
            avatarStyle: userData.avatarStyle || 'set1',
            level: userData.level || 1,
            lastSeen: serverTimestamp()
        });

        // Auto-remove on disconnect
        onDisconnect(onlineRef).remove();

        console.log('Set online status');
        return true;
    } catch (error) {
        console.error('Error setting online status:', error);
        throw error;
    }
};

export const setOfflineStatus = async (userId) => {
    try {
        await remove(ref(rtdb, `online/${userId}`));
        console.log('Set offline status');
        return true;
    } catch (error) {
        console.error('Error setting offline status:', error);
        throw error;
    }
};

export const listenToOnlinePlayers = (callback) => {
    const onlineRef = ref(rtdb, 'online');
    return onValue(onlineRef, (snapshot) => {
        if (snapshot.exists()) {
            const players = [];
            snapshot.forEach((childSnapshot) => {
                players.push({
                    userId: childSnapshot.key,
                    ...childSnapshot.val()
                });
            });
            callback(players);
        } else {
            callback([]);
        }
    });
};

// ==================== CHALLENGE SYSTEM ====================

export const sendChallenge = async (fromUserId, toUserId, fromUserData) => {
    try {
        const challengeRef = ref(rtdb, `challenges/${toUserId}/${fromUserId}`);
        await set(challengeRef, {
            from: {
                userId: fromUserId,
                username: fromUserData.username || 'Player',
                guardianClass: fromUserData.guardianClass || 'Warrior',
                avatarStyle: fromUserData.avatarStyle || 'set1',
                level: fromUserData.level || 1,
                rating: fromUserData.rating || 1000,
                baseStats: fromUserData.baseStats || { hp: 100, attack: 10, defense: 5, speed: 10 }
            },
            status: 'pending',
            timestamp: serverTimestamp()
        });

        // Track challenge sent for achievements
        try {
            const userRef = doc(db, "players", fromUserId);
            await updateDoc(userRef, {
                challengesSent: increment(1)
            });
        } catch (err) {
            console.log('Could not track challenge sent:', err);
        }

        // Track challenge received for the opponent
        try {
            const opponentRef = doc(db, "players", toUserId);
            await updateDoc(opponentRef, {
                challengesReceived: increment(1)
            });
        } catch (err) {
            console.log('Could not track challenge received:', err);
        }

        console.log(`Challenge sent from ${fromUserId} to ${toUserId}`);
        return true;
    } catch (error) {
        console.error('Error sending challenge:', error);
        throw error;
    }
};

export const listenToChallenges = (userId, callback) => {
    const challengesRef = ref(rtdb, `challenges/${userId}`);
    return onValue(challengesRef, (snapshot) => {
        if (snapshot.exists()) {
            const challenges = [];
            snapshot.forEach((childSnapshot) => {
                challenges.push({
                    challengeId: childSnapshot.key,
                    ...childSnapshot.val()
                });
            });
            callback(challenges);
        } else {
            callback([]);
        }
    });
};

export const acceptChallenge = async (userId, challengerId, challengerData) => {
    try {
        // Track challenge accepted for achievements
        try {
            const userRef = doc(db, "players", userId);
            await updateDoc(userRef, {
                challengesAccepted: increment(1)
            });
        } catch (err) {
            console.log('Could not track challenge accepted:', err);
        }

        // Get current user data
        const userData = await getUserData(userId);

        // Create battle
        const battleId = await createBattle(userId, challengerId, userData, challengerData);

        // Remove challenge
        await remove(ref(rtdb, `challenges/${userId}/${challengerId}`));

        console.log(`Challenge accepted, battle created: ${battleId}`);
        return battleId;
    } catch (error) {
        console.error('Error accepting challenge:', error);
        throw error;
    }
};

export const declineChallenge = async (userId, challengerId) => {
    try {
        await remove(ref(rtdb, `challenges/${userId}/${challengerId}`));
        console.log(`Challenge declined from ${challengerId}`);
        return true;
    } catch (error) {
        console.error('Error declining challenge:', error);
        throw error;
    }
};

export const cancelChallenge = async (toUserId, fromUserId) => {
    try {
        await remove(ref(rtdb, `challenges/${toUserId}/${fromUserId}`));
        console.log('Challenge cancelled');
        return true;
    } catch (error) {
        console.error('Error cancelling challenge:', error);
        throw error;
    }
};

// ==================== BATTLE SYSTEM ====================

export const createBattle = async (player1Id, player2Id, player1Data, player2Data) => {
    try {
        const battlesRef = ref(rtdb, 'battles');
        const newBattleRef = push(battlesRef);
        const battleId = newBattleRef.key;

        const battleData = {
            battleId,
            player1: {
                userId: player1Id,
                username: player1Data.username || 'Player1',
                guardianClass: player1Data.guardianClass || 'Warrior',
                avatarStyle: player1Data.avatarStyle || 'set1',
                rating: player1Data.rating || 1000,
                hp: player1Data.baseStats?.hp || 100,
                maxHp: player1Data.baseStats?.hp || 100,
                energy: 100,
                maxEnergy: 100,
                attack: player1Data.baseStats?.attack || 15,
                defense: player1Data.baseStats?.defense || 5,
                speed: player1Data.baseStats?.speed || 10,
                potions: 3,
                defending: false,
                ready: false,
                connected: false
            },
            player2: {
                userId: player2Id,
                username: player2Data.from?.username || player2Data.username || 'Player2',
                guardianClass: player2Data.from?.guardianClass || player2Data.guardianClass || 'Warrior',
                avatarStyle: player2Data.from?.avatarStyle || player2Data.avatarStyle || 'set1',
                rating: player2Data.from?.rating || player2Data.rating || 1000,
                hp: player2Data.from?.baseStats?.hp || player2Data.baseStats?.hp || 100,
                maxHp: player2Data.from?.baseStats?.hp || player2Data.baseStats?.hp || 100,
                energy: 100,
                maxEnergy: 100,
                attack: player2Data.from?.baseStats?.attack || player2Data.baseStats?.attack || 15,
                defense: player2Data.from?.baseStats?.defense || player2Data.baseStats?.defense || 5,
                speed: player2Data.from?.baseStats?.speed || player2Data.baseStats?.speed || 10,
                potions: 3,
                defending: false,
                ready: false,
                connected: false
            },
            currentTurn: 'player1',
            turnStartTime: Date.now(),
            gameState: null,
            status: 'waiting',
            createdAt: serverTimestamp()
        };

        await set(newBattleRef, battleData);

        // Notify both players by adding to their user_battles node
        const userBattlesRef1 = ref(rtdb, `user_battles/${player1Id}/${battleId}`);
        const userBattlesRef2 = ref(rtdb, `user_battles/${player2Id}/${battleId}`);

        await set(userBattlesRef1, true);
        await set(userBattlesRef2, true);

        console.log(`Battle created: ${battleId}`);
        return battleId;
    } catch (error) {
        console.error('Error creating battle:', error);
        throw error;
    }
};

export const listenToUserBattles = (userId, callback) => {
    const userBattlesRef = ref(rtdb, `user_battles/${userId}`);
    return onValue(userBattlesRef, (snapshot) => {
        if (snapshot.exists()) {
            // Get the last battle ID (most recent)
            const battles = snapshot.val();
            const battleIds = Object.keys(battles);
            const latestBattleId = battleIds[battleIds.length - 1];
            callback(latestBattleId);
        } else {
            callback(null);
        }
    });
};

export const listenToBattle = (battleId, callback) => {
    const battleRef = ref(rtdb, `battles/${battleId}`);
    return onValue(battleRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.val());
        } else {
            callback(null);
        }
    });
};

export const setPlayerReady = async (battleId, playerId) => {
    try {
        const battleRef = ref(rtdb, `battles/${battleId}`);
        const snapshot = await get(battleRef);

        if (!snapshot.exists()) throw new Error('Battle not found');

        const battle = snapshot.val();
        const playerKey = battle.player1.userId === playerId ? 'player1' : 'player2';

        await update(ref(rtdb, `battles/${battleId}/${playerKey}`), {
            ready: true
        });

        // If both ready, start game
        const updatedSnapshot = await get(battleRef);
        const updatedBattle = updatedSnapshot.val();
        if (updatedBattle.player1.ready && updatedBattle.player2.ready) {
            await update(battleRef, {
                status: 'active'
            });
        }

        return true;
    } catch (error) {
        console.error('Error setting player ready:', error);
        throw error;
    }
};

export const submitMove = async (battleId, playerId, move) => {
    try {
        const battleRef = ref(rtdb, `battles/${battleId}`);
        const snapshot = await get(battleRef);

        if (!snapshot.exists()) throw new Error('Battle not found');

        const battle = snapshot.val();
        const playerKey = battle.player1.userId === playerId ? 'player1' : 'player2';
        const opponentKey = playerKey === 'player1' ? 'player2' : 'player1';
        const isPlayerTurn = (battle.currentTurn === playerKey);

        if (!isPlayerTurn) {
            console.log('Not your turn');
            return false;
        }

        const attacker = battle[playerKey];
        const defender = battle[opponentKey];

        // Process the move and update game state
        const updates = {};

        // Reset defending status at start of turn
        if (attacker.defending) {
            updates[`${playerKey}/defending`] = false;
        }

        // Regenerate energy
        const newEnergy = Math.min((attacker.maxEnergy || 100), (attacker.energy || 0) + 10);
        updates[`${playerKey}/energy`] = newEnergy;

        switch (move.type) {
            case 'attack': {
                // Calculate damage
                const variance = Math.floor(Math.random() * 5);
                let damage = Math.max(1, ((attacker.attack || 15) + variance) - (defender.defense || 5));

                // Check for crit (Rogue has 20% chance)
                if (attacker.guardianClass === 'Rogue' && Math.random() < 0.2) {
                    damage *= 2;
                }

                // Apply defending bonus
                if (defender.defending) {
                    damage = Math.floor(damage * 0.5);
                }

                updates[`${opponentKey}/hp`] = Math.max(0, (defender.hp || 100) - damage);
                updates[`${opponentKey}/defending`] = false;
                break;
            }

            case 'special': {
                const config = CLASS_CONFIG[attacker.guardianClass];
                const ability = config?.specialAbility;

                if (!ability) return false;

                const energyCost = ability.energyCost;
                if ((attacker.energy || 0) < energyCost) return false;

                let damage = Math.floor((attacker.attack || 15) * ability.damageMultiplier);

                // Class-specific effects
                if (attacker.guardianClass === 'Mage') {
                    // Mage ignores defense
                } else if (attacker.guardianClass === 'Rogue') {
                    // Rogue has high crit chance on special
                    if (Math.random() < 0.5) {
                        damage *= 2;
                    }
                    if (defender.defending) damage = Math.floor(damage * 0.5);
                } else {
                    // Warrior and others apply defense normally
                    if (defender.defending) damage = Math.floor(damage * 0.5);
                }

                // Warrior gains defense boost
                if (attacker.guardianClass === 'Warrior') {
                    // In a real implementation, we'd add a buff system here
                    // For now, maybe just heal a tiny bit or add temporary armor?
                    // Let's just keep it simple for MVP and maybe add a small heal as "defense"
                    // or just leave it as damage for now since buffs aren't fully implemented in DB structure
                }

                updates[`${playerKey}/energy`] = (attacker.energy || 0) - energyCost;
                updates[`${opponentKey}/hp`] = Math.max(0, (defender.hp || 100) - damage);
                updates[`${opponentKey}/defending`] = false;
                break;
            }

            case 'defend': {
                updates[`${playerKey}/defending`] = true;
                break;
            }

            case 'heal': {
                if ((attacker.potions || 0) <= 0) return false;

                updates[`${playerKey}/hp`] = Math.min((attacker.maxHp || 100), (attacker.hp || 100) + 50);
                updates[`${playerKey}/potions`] = (attacker.potions || 0) - 1;
                break;
            }
        }

        // Check for game over
        const newDefenderHp = updates[`${opponentKey}/hp`] !== undefined ? updates[`${opponentKey}/hp`] : defender.hp;
        if (newDefenderHp <= 0) {
            updates.status = 'ended';
            updates.winner = playerId;
            updates.endedAt = serverTimestamp();
        } else {
            updates.currentTurn = opponentKey;
            updates.turnStartTime = Date.now();
        }

        updates.lastMove = { player: playerKey, move, timestamp: Date.now() };

        await update(battleRef, updates);

        // If game ended, clean up user_battles
        if (updates.status === 'ended') {
            await remove(ref(rtdb, `user_battles/${battle.player1.userId}/${battleId}`));
            await remove(ref(rtdb, `user_battles/${battle.player2.userId}/${battleId}`));
        }

        return true;
    } catch (error) {
        console.error('Error submitting move:', error);
        throw error;
    }
};

export const endBattle = async (battleId, winnerId) => {
    try {
        const battleRef = ref(rtdb, `battles/${battleId}`);

        // Get battle data to find both players
        const snapshot = await get(battleRef);
        if (!snapshot.exists()) {
            console.warn('Battle not found when trying to end it');
            return false;
        }

        const battle = snapshot.val();
        const player1Id = battle.player1.userId;
        const player2Id = battle.player2.userId;

        // Update battle status
        await update(battleRef, {
            status: 'ended',
            winner: winnerId,
            endedAt: serverTimestamp()
        });

        // IMMEDIATELY remove from both players' user_battles to prevent redirect loop
        await remove(ref(rtdb, `user_battles/${player1Id}/${battleId}`));
        await remove(ref(rtdb, `user_battles/${player2Id}/${battleId}`));

        // Clean up battle data after 1 minute
        setTimeout(async () => {
            await remove(battleRef);
        }, 60000);

        return true;
    } catch (error) {
        console.error('Error ending battle:', error);
        throw error;
    }
};

export const getBattleStatus = async (battleId) => {
    try {
        const snapshot = await get(ref(rtdb, `battles/${battleId}/status`));
        return snapshot.exists() ? snapshot.val() : null;
    } catch (error) {
        console.error('Error getting battle status:', error);
        return null;
    }
};

export const handleDisconnect = async (battleId, playerId) => {
    // Disabling auto-loss on disconnect for now to allow page refreshes
    // In a real game, we'd want a reconnection window (e.g. 30s) before forfeiting
    /*
    try {
        const battleRef = ref(rtdb, `battles/${battleId}`);
        const snapshot = await get(battleRef);

        if (!snapshot.exists()) return;

        const battle = snapshot.val();
        if (battle.status !== 'ended') {
            const opponentId = battle.player1.userId === playerId ? battle.player2.userId : battle.player1.userId;
            await endBattle(battleId, opponentId);
        }
    } catch (error) {
        console.error('Error handling disconnect:', error);
    }
    */
};

export const setBattlePresence = async (battleId, playerId) => {
    try {
        const battleRef = ref(rtdb, `battles/${battleId}`);
        const snapshot = await get(battleRef);

        if (!snapshot.exists()) return;

        const battle = snapshot.val();
        const playerKey = battle.player1.userId === playerId ? 'player1' : 'player2';
        const presenceRef = ref(rtdb, `battles/${battleId}/${playerKey}/connected`);

        // Set connected to true
        await set(presenceRef, true);

        // Set to false on disconnect
        onDisconnect(presenceRef).set(false);

        return presenceRef;
    } catch (error) {
        console.error('Error setting battle presence:', error);
    }
};
