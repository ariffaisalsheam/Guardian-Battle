import { db } from '../firebase';
import { doc, getDoc, updateDoc, runTransaction } from 'firebase/firestore';
import { initializePlayerProfile } from './profileService';

export const marketplaceItems = [
    { id: 'potion_health', name: 'Health Potion', description: 'Restores 50 HP', price: 50, type: 'consumable' },
    { id: 'sword_iron', name: 'Iron Sword', description: 'Increases Attack by 5', price: 150, type: 'weapon' },
    { id: 'shield_wood', name: 'Wooden Shield', description: 'Increases Defense by 3', price: 100, type: 'armor' },
];

export const getUserData = async (userId) => {
    try {
        const userRef = doc(db, "players", userId);
        const docSnap = await getDoc(userRef);

        if (docSnap.exists()) {
            return docSnap.data();
        } else {
            console.log("No such document! Initializing profile...");
            await initializePlayerProfile(userId, 'unknown@email.com');
            const newDocSnap = await getDoc(userRef);
            return newDocSnap.data();
        }
    } catch (error) {
        console.error("Error fetching user data:", error);
        throw error;
    }
};

export const buyItem = async (userId, item) => {
    try {
        const userRef = doc(db, "players", userId);

        await runTransaction(db, async (transaction) => {
            const userDoc = await transaction.get(userRef);
            if (!userDoc.exists()) {
                throw new Error("User does not exist!");
            }

            const userData = userDoc.data();
            const currentCoins = userData.coins || 0;

            if (currentCoins < item.price) {
                throw new Error("Insufficient funds!");
            }

            const newInventory = [...(userData.inventory || [])];
            // For equipment, check if already owned to prevent duplicates if desired
            if (item.type !== 'consumable' && newInventory.includes(item.name)) {
                throw new Error("Item already owned!");
            }
            newInventory.push(item.name);

            transaction.update(userRef, {
                coins: currentCoins - item.price,
                inventory: newInventory
            });
        });

        return true;
    } catch (error) {
        console.error("Error buying item:", error);
        throw error;
    }
};
