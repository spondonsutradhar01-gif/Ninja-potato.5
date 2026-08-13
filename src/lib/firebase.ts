import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDY5KxMGnRXG_QtCEya9mZFBj_wRiFqsZ4",
  authDomain: "arched-ensign-5gtt6.firebaseapp.com",
  projectId: "arched-ensign-5gtt6",
  storageBucket: "arched-ensign-5gtt6.firebasestorage.app",
  messagingSenderId: "954704828669",
  appId: "1:954704828669:web:2feb649fe6f02a9f998694"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, "ai-studio-ninjapotato-4629007c-cb28-4a68-bca5-a32d8fef2a9d");
