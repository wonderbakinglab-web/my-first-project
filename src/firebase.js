import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCCTrkKJcbfWcMyOBKRsiupMculqNGMsCY",
    authDomain: "sketchbook-final-2026.firebaseapp.com",
    projectId: "sketchbook-final-2026",
    storageBucket: "sketchbook-final-2026.firebasestorage.app",
    messagingSenderId: "119382308754",
    appId: "1:119382308754:web:5f944391acd1fb1c97334b"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
