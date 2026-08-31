import { initializeApp } from 'firebase/app';
import { getFirestore, getDoc, doc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function checkPresident() {
  const cred = await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
  console.log("Logged in as President:", cred.user.uid);
  
  try {
    const { runTransaction, serverTimestamp } = require('firebase/firestore');
    const reqRef = doc(db, 'joinRequests', 'H1BszfC0rP2X7J2xMIfv'); // I need a real request ID
  } catch(e) {}
  process.exit(0);
}

checkPresident();
