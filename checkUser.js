import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, where } from 'firebase/firestore';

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

async function checkUser() {
  await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
  const email = 'nallagarijeevans@gmail.com';
  console.log(`Checking Firestore for email: ${email}`);
  
  const snap = await getDocs(query(collection(db, 'members'), where('email', '==', email)));
  if (snap.empty) {
    console.log("No member found in Firestore.");
  } else {
    snap.docs.forEach(d => {
      console.log(`Found member doc: ID=${d.id}, uid=${d.data().uid}`);
    });
  }
  process.exit(0);
}

checkUser();
