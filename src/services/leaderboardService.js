import { db } from '../firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';

export const getLeaderboard = async (sortBy = 'rating') => {
    try {
        // Map UI sort keys to Firestore fields
        const sortField = {
            'richest': 'coins',
            'rating': 'rating',
            'wins': 'wins'
        }[sortBy] || 'rating';

        const q = query(collection(db, "players"), orderBy(sortField, "desc"), limit(50));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map((doc, index) => ({
            rank: index + 1,
            id: doc.id,
            ...doc.data()
        }));
    } catch (error) {
        console.error("Error fetching leaderboard:", error);
        return [];
    }
};
