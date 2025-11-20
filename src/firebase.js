// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getDatabase } from "firebase/database";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCKNdPBVzLvDWFHuPjpAPjlq2DMfL_Esuc",
    authDomain: "clicktowngame.firebaseapp.com",
    databaseURL: "https://clicktowngame-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "clicktowngame",
    storageBucket: "clicktowngame.firebasestorage.app",
    messagingSenderId: "574597884359",
    appId: "1:574597884359:web:dbd2c8ebf02dddef21d1e2",
    measurementId: "G-SE82E120JP"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const rtdb = getDatabase(app); // Realtime Database for multiplayer
export default app;
