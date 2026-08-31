import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, deleteDoc, updateDoc, query, where } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, deleteUser, fetchSignInMethodsForEmail } from 'firebase/auth';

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

async function cleanup() {
  try {
    const email = 'nallagarijeevans@gmail.com';
    const username = '1nt24ai035';
    const tempUid = 'temp_1nt24ai035';

    await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
    console.log("Logged in as President");

    // 1. Delete temp member doc
    await deleteDoc(doc(db, 'members', tempUid));
    console.log("Deleted temp member doc");

    // 2. Skip username doc (forbidden by rules, it's fine if it stays)
    console.log("Skipped username doc deletion");

    // 3. Reset join request status
    const reqs = await getDocs(query(collection(db, 'joinRequests'), where('email', '==', email)));
    for (const d of reqs.docs) {
      await updateDoc(doc(db, 'joinRequests', d.id), {
        status: 'pending',
        acceptedByPresident: null,
        acceptedAt: null
      });
      console.log(`Reset request ${d.id} to pending`);
    }

    console.log("Cleanup complete!");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

cleanup();
