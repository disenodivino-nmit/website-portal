import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function checkEmptyMembers() {
  await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
  const snap = await getDocs(collection(db, 'members'));
  console.log(`Total members: ${snap.size}`);
  snap.docs.forEach(d => {
    const data = d.data();
    if (!data.displayName) {
      console.log(`EMPTY MEMBER found: ID=${d.id}, data:`, data);
    }
  });
  process.exit(0);
}

checkEmptyMembers();
