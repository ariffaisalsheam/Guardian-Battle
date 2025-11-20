import { db } from '../firebase';
import { doc, getDoc, updateDoc, arrayUnion } from 'firebase/firestore';
import { ACHIEVEMENTS, getAllAchievements, getAchievementProgress } from '../utils/achievementsConfig';
import { calculateLevel } from '../utils/levelUtils';

export { ACHIEVEMENTS, getAllAchievements } from '../utils/achievementsConfig';

export const checkAchievements = async (userId) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) return [];

        const userData = docSnap.data();
        const currentAchievements = userData.achievements || [];
        const newAchievements = [];

        // Check each achievement
        for (const achievement of getAllAchievements()) {
            // Skip if already unlocked
            if (currentAchievements.includes(achievement.id)) continue;

            // Check if criteria met
            if (achievement.check(userData)) {
                newAchievements.push(achievement);
                await updateDoc(userRef, {
                    achievements: arrayUnion(achievement.id)
                });
            }
        }

        return newAchievements;
    } catch (error) {
        console.error("Error checking achievements:", error);
        return [];
    }
};

export const getPlayerAchievements = async (userId) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) return [];

        const userData = docSnap.data();
        const achievementIds = userData.achievements || [];

        return getAllAchievements().filter(a => achievementIds.includes(a.id));
    } catch (error) {
        console.error("Error fetching achievements:", error);
        return [];
    }
};

// Get achievement progress for a specific user
export const getPlayerAchievementProgress = async (userId) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) return [];

        const userData = docSnap.data();
        const achievements = getAllAchievements();

        return achievements.map(achievement => ({
            ...achievement,
            unlocked: (userData.achievements || []).includes(achievement.id),
            progress: getAchievementProgress(achievement, userData)
        }));
    } catch (error) {
        console.error("Error fetching achievement progress:", error);
        return [];
    }
};

// Calculate XP gain for a game result
export const calculateXP = (isWin, perfectGame = false) => {
    let xp = isWin ? 50 : 10; // Base XP
    if (perfectGame) xp += 25; // Bonus for perfect game
    return xp;
};

// Add XP and check for level up
export const addXP = async (userId, xpGain) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) return { leveled: false };

        const userData = docSnap.data();
        const currentXP = userData.xp || 0;
        const currentLevel = userData.level || 1;
        const newXP = currentXP + xpGain;
        const newLevel = calculateLevel(newXP);
        const leveled = newLevel > currentLevel;

        await updateDoc(userRef, {
            xp: newXP,
            level: newLevel
        });

        return { leveled, newLevel, newXP };
    } catch (error) {
        console.error("Error adding XP:", error);
        return { leveled: false };
    }
};


