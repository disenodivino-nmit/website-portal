import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, setDoc, doc } from 'firebase/firestore';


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

async function syncUsernames() {
  try {
    const cred = await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
    console.log("Logged in as President:", cred.user.uid);
    const snap = await getDocs(collection(db, 'members'));
    console.log(`Found ${snap.docs.length} members`);
    for (const d of snap.docs) {
      const data = d.data();
      if (data.username && data.email) {
        await setDoc(doc(db, 'usernames', data.username.toLowerCase().trim()), {
          username: data.username.toLowerCase().trim(),
          email: data.email,
          uid: data.uid || d.id
        });
        console.log(`Synced username: ${data.username}`);
      }
    }
    console.log("Done syncing usernames!");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

syncUsernames();
