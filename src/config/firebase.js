// src/config/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDoZUa45GsSFlDf8A-5Xii5VMz20lSddbk",
  authDomain: "mahasiswaapp-83c81.firebaseapp.com",
  projectId: "mahasiswaapp-83c81",
  storageBucket: "mahasiswaapp-83c81.firebasestorage.app",
  messagingSenderId: "211484889852",
  appId: "1:211484889852:web:d46478f6ed336018577d79",
  measurementId: "G-GYQG02WYEE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

export default app;
