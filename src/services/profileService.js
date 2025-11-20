import { db } from '../firebase';
import { doc, getDoc, updateDoc, setDoc, deleteDoc } from 'firebase/firestore';

import { GUARDIAN_CLASSES, getClassModifiers } from '../config/guardianClasses';

export { GUARDIAN_CLASSES, getClassModifiers };



export const PREMIUM_AVATARS = [
    { id: 'premium_avatar_1', name: 'Neon Warrior', price: 1000, src: '/avatars/premium_avatar_1.png' },
    { id: 'premium_avatar_2', name: 'Cyber Rogue', price: 1200, src: '/avatars/premium_avatar_2.png' },
    { id: 'premium_avatar_3', name: 'Mech Enforcer', price: 1500, src: '/avatars/premium_avatar_3.png' },
    { id: 'premium_avatar_4', name: 'Divine Android', price: 2000, src: '/avatars/premium_avatar_4.png' }
];

export const updateProfile = async (userId, updates) => {
    try {
        const userRef = doc(db, "players", userId);
        await updateDoc(userRef, updates);
        console.log('Profile updated successfully');
        return true;
    } catch (error) {
        console.error("Error updating profile:", error);
        throw error;
    }
};

export const getPlayerStats = async (userId) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (docSnap.exists()) {
            const data = docSnap.data();
            const totalBattles = (data.wins || 0) + (data.losses || 0);
            const winRate = totalBattles > 0 ? ((data.wins || 0) / totalBattles * 100).toFixed(1) : 0;

            // Ensure baseStats exists for legacy users
            const baseStats = data.baseStats || { hp: 100, attack: 10, defense: 5, speed: 10 };
            const ownedAvatars = data.ownedAvatars || [];

            return {
                ...data,
                baseStats,
                ownedAvatars,
                totalBattles,
                winRate
            };
        }
        return null;
    } catch (error) {
        console.error("Error fetching player stats:", error);
        throw error;
    }
};

export const updateAvatar = async (userId, avatarStyle) => {
    // Check if it's a premium avatar and if user owns it
    if (avatarStyle.startsWith('premium_')) {
        const stats = await getPlayerStats(userId);
        if (!stats.ownedAvatars.includes(avatarStyle)) {
            throw new Error("You don't own this avatar!");
        }
    }
    return updateProfile(userId, { avatarStyle });
};

export const selectGuardianClass = async (userId, className) => {
    if (!Object.values(GUARDIAN_CLASSES).includes(className)) {
        throw new Error('Invalid guardian class');
    }
    return updateProfile(userId, { guardianClass: className });
};

export const updateUsername = async (userId, username) => {
    if (!username || username.length < 3 || username.length > 20) {
        throw new Error('Username must be between 3 and 20 characters');
    }
    return updateProfile(userId, { username });
};

export const initializePlayerProfile = async (userId, email, username) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) {
            await setDoc(userRef, {
                email,
                username: username || email.split('@')[0],
                coins: 500,
                wins: 0,
                losses: 0,
                rating: 1000,
                level: 1,
                xp: 0,
                inventory: [],
                guardianClass: GUARDIAN_CLASSES.WARRIOR,
                avatarStyle: 'set1',
                baseStats: { hp: 100, attack: 10, defense: 5, speed: 10 },
                ownedAvatars: [],
                achievements: [],
                dailyStreak: 0,
                totalDamageDealt: 0,
                totalDamageTaken: 0,
                // New achievement tracking fields
                perfectGames: 0,
                coinsSpent: 0,
                winStreak: 0,
                maxWinStreak: 0,
                classWins: { Warrior: 0, Mage: 0, Rogue: 0 },
                practiceWins: 0,
                hardAIWins: 0,
                challengesSent: 0,
                challengesAccepted: 0,
                challengesReceived: 0,
                statUpgrades: { hp: 0, attack: 0, defense: 0, speed: 0 },
                createdAt: new Date().toISOString()
            });
        }

        return true;
    } catch (error) {
        console.error("Error initializing player profile:", error);
        throw error;
    }
};

export const deletePlayerProfile = async (userId) => {
    try {
        await deleteDoc(doc(db, "players", userId));
        return true;
    } catch (error) {
        console.error("Error deleting player profile:", error);
        throw error;
    }
};

export const upgradeStat = async (userId, statName, cost) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) throw new Error("User not found");

        const data = docSnap.data();
        if (data.coins < cost) throw new Error("Insufficient coins");

        const currentStats = data.baseStats || { hp: 100, attack: 10, defense: 5, speed: 10 };
        const newStats = { ...currentStats, [statName]: currentStats[statName] + (statName === 'hp' ? 10 : 1) };

        // Track stat upgrades for achievements
        const statUpgrades = data.statUpgrades || { hp: 0, attack: 0, defense: 0, speed: 0 };
        const newStatUpgrades = { ...statUpgrades, [statName]: (statUpgrades[statName] || 0) + 1 };

        await updateDoc(userRef, {
            coins: data.coins - cost,
            baseStats: newStats,
            coinsSpent: (data.coinsSpent || 0) + cost,
            statUpgrades: newStatUpgrades
        });

        return { success: true, newStats, newCoins: data.coins - cost };
    } catch (error) {
        console.error("Error upgrading stat:", error);
        throw error;
    }
};

export const purchaseAvatar = async (userId, avatarId, cost) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (!docSnap.exists()) throw new Error("User not found");

        const data = docSnap.data();
        if (data.coins < cost) throw new Error("Insufficient coins");

        const ownedAvatars = data.ownedAvatars || [];
        if (ownedAvatars.includes(avatarId)) throw new Error("Avatar already owned");

        await updateDoc(userRef, {
            coins: data.coins - cost,
            ownedAvatars: [...ownedAvatars, avatarId],
            coinsSpent: (data.coinsSpent || 0) + cost
        });

        return { success: true, newCoins: data.coins - cost };
    } catch (error) {
        console.error("Error purchasing avatar:", error);
        throw error;
    }
};
