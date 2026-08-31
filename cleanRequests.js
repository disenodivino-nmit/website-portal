import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function cleanStaleRequests() {
  const targetEmail = "nallagarijeevans@gmail.com";
  console.log("Cleaning stale requests for", targetEmail);

  const q = query(collection(db, 'joinRequests'), where('email', '==', targetEmail));
  const snap = await getDocs(q);
  
  if (snap.empty) {
    console.log("No stale requests found for this email.");
  }

  for (const d of snap.docs) {
    console.log("Deleting request:", d.id);
    await deleteDoc(d.ref);
  }

  const qGmail = query(collection(db, 'joinRequests'), where('gmail', '==', targetEmail));
  const snapGmail = await getDocs(qGmail);
  for (const d of snapGmail.docs) {
    console.log("Deleting request (gmail):", d.id);
    await deleteDoc(d.ref);
  }

  console.log("Cleanup complete!");
}

cleanStaleRequests().then(() => process.exit(0)).catch(console.error);
