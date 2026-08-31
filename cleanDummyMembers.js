import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';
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

async function cleanDummyMembers() {
  await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
  const snap = await getDocs(collection(db, 'members'));
  for (const d of snap.docs) {
    const data = d.data();
    if (!data.displayName) {
      console.log(`Deleting dummy member: ID=${d.id}`);
      await deleteDoc(doc(db, 'members', d.id));
      if (data.email) {
        const username = data.email.split('@')[0];
        try { await deleteDoc(doc(db, 'usernames', username)); } catch(e) {}
      }
    }
  }
  console.log("Cleanup complete!");
  process.exit(0);
}

cleanDummyMembers();
