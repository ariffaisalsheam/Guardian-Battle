import { db } from '../firebase';
import { doc, updateDoc, increment, getDoc, setDoc } from 'firebase/firestore';
import { checkAchievements, calculateXP, addXP } from './achievementService';
import { calculateRatingChange } from '../utils/ratingUtils';


export const recordGameResult = async (userId, result, reward = 0, perfectGame = false, opponentRating = null, isMultiplayer = false, guardianClass = null, isPractice = false, difficulty = null) => {
    if (!userId) return;

    try {
        const userRef = doc(db, "players", userId);

        // Ensure document exists before updating
        const docSnap = await getDoc(userRef);
        if (!docSnap.exists()) {
            await setDoc(userRef, {
                coins: 500,
                wins: 0,
                losses: 0,
                inventory: [],
                winStreak: 0,
                maxWinStreak: 0,
                perfectGames: 0,
                coinsSpent: 0,
                rating: 1000,
                highestRating: 1000,
                classWins: { Warrior: 0, Mage: 0, Rogue: 0 },
                practiceWins: 0,
                hardAIWins: 0
            });
        }

        const isWin = result === 'win';
        const currentData = docSnap.exists() ? docSnap.data() : {};
        const currentStreak = currentData.winStreak || 0;
        const maxStreak = currentData.maxWinStreak || 0;
        const currentRating = currentData.rating || 1000;
        const currentHighest = currentData.highestRating || currentRating;

        // Calculate rating change for multiplayer battles
        let ratingChange = 0;
        if (isMultiplayer && opponentRating !== null) {
            ratingChange = calculateRatingChange(currentRating, opponentRating, isWin);
        }

        const newRating = isMultiplayer ? Math.max(0, currentRating + ratingChange) : currentRating;
        const newHighest = Math.max(currentHighest, newRating);

        if (isWin) {
            const newStreak = currentStreak + 1;
            const newMaxStreak = Math.max(maxStreak, newStreak);

            const updates = {
                coins: increment(reward || 100),
                wins: increment(1),
                winStreak: newStreak,
                maxWinStreak: newMaxStreak,
                ...(perfectGame && { perfectGames: increment(1) })
            };

            // Track class-specific wins
            if (guardianClass && ['Warrior', 'Mage', 'Rogue'].includes(guardianClass)) {
                const classWins = currentData.classWins || { Warrior: 0, Mage: 0, Rogue: 0 };
                updates.classWins = {
                    ...classWins,
                    [guardianClass]: (classWins[guardianClass] || 0) + 1
                };
            }

            // Track practice mode wins
            if (isPractice) {
                updates.practiceWins = increment(1);
                if (difficulty === 'hard') {
                    updates.hardAIWins = increment(1);
                }
            }

            if (isMultiplayer) {
                updates.rating = newRating;
                updates.highestRating = newHighest;
            }

            await updateDoc(userRef, updates);
            console.log(`Game recorded: ${userId} WON (+${reward || 100} coins)${isMultiplayer ? ` (${ratingChange >= 0 ? '+' : ''}${ratingChange} rating)` : ''}${perfectGame ? ' - PERFECT GAME!' : ''}${isPractice ? ' [PRACTICE]' : ''}`);
        } else {
            const updates = {
                coins: increment(reward || -50),
                losses: increment(1),
                winStreak: 0, // Reset streak on loss
            };

            if (isMultiplayer) {
                updates.rating = newRating;
                updates.highestRating = newHighest;
            }

            await updateDoc(userRef, updates);
            console.log(`Game recorded: ${userId} LOST (${reward || -50} coins)${isMultiplayer ? ` (${ratingChange >= 0 ? '+' : ''}${ratingChange} rating)` : ''}${isPractice ? ' [PRACTICE]' : ''}`);
        }

        // Calculate and add XP
        const xpGain = calculateXP(isWin, perfectGame);
        const xpResult = await addXP(userId, xpGain);

        // Check for new achievements
        const newAchievements = await checkAchievements(userId);

        return {
            xpGain,
            levelUp: xpResult.leveled,
            newLevel: xpResult.newLevel,
            newAchievements,
            ratingChange: isMultiplayer ? ratingChange : 0,
            newRating: isMultiplayer ? newRating : currentRating
        };
    } catch (error) {
        console.error("Error recording game result:", error);
        throw error;
    }
};
