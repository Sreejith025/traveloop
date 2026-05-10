import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBP2i1BNhsipqrgYCm3R_Zge1fxru6kZXI",
    authDomain: "traveloop-d3ae7.firebaseapp.com",
    projectId: "traveloop-d3ae7",
    storageBucket: "traveloop-d3ae7.firebasestorage.app",
    messagingSenderId: "870406763397",
    appId: "1:870406763397:web:acfc6cf421f60393c38aec"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);