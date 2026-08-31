import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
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

async function checkLatestMembers() {
  await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');

  const snap = await getDocs(query(collection(db, 'members'), orderBy('updatedAt', 'desc'), limit(5)));
  
  console.log("--- Latest 5 members ---");
  for (const d of snap.docs) {
    const data = d.data();
    console.log(`Name: ${data.displayName}`);
    console.log(`Email: ${data.email}`);
    console.log(`UID field: ${data.uid}`);
    console.log(`Doc ID: ${d.id}`);
    console.log(`USN: ${data.usn}`);
    console.log(`Gmail: ${data.gmail}`);
    console.log("------------------------");
  }
  process.exit(0);
}

checkLatestMembers();
