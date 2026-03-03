import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA_sqnpQzlkxkBrY8MGkyczIFFT1udEEwE",
  authDomain: "campucconnect.firebaseapp.com",
  projectId: "campucconnect",
  storageBucket: "campucconnect.firebasestorage.app",
  messagingSenderId: "707726901417",
  appId: "1:707726901417:web:2b82916b6269b5ceb029b8",
  measurementId: "G-JLBMRTY9LY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Configure Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account' // Always show account selection
});
