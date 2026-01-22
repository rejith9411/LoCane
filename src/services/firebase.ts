import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyDmFaaZ9qEViTSnpkRXcFVzK3jcmFf7Rxo',
  authDomain: 'locane-3e624.firebaseapp.com',
  projectId: 'locane-3e624',
  storageBucket: 'locane-3e624.firebasestorage.app',
  messagingSenderId: '579231743248',
  appId: '1:579231743248:web:e900015e646c62b5557995',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
