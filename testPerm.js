import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';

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

async function testPerm() {
  const cred = await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
  console.log("Logged in as President:", cred.user.uid);
  
  const secondaryApp = initializeApp(firebaseConfig, 'SecondaryAuthApp');
  const secondaryAuth = getAuth(secondaryApp);
  
  try {
    const userCredential = await createUserWithEmailAndPassword(secondaryAuth, 'testperm6@gmail.com', '1TEST666');
    const newUid = userCredential.user.uid;
    console.log("Created secondary user:", newUid);
    await signOut(secondaryAuth);
    
    console.log("Current primary user:", auth.currentUser.uid);
    
    console.log("Attempting to write to members...");
    await setDoc(doc(db, 'members', newUid), {
      uid: newUid,
      email: 'testperm6@gmail.com',
      role: 'member',
      status: 'active',
      position: 'Member',
    });
    console.log("Attempting to write to usernames...");
    await setDoc(doc(db, 'usernames', 'testperm6'), {
      username: 'testperm6',
      email: 'testperm6@gmail.com',
      uid: newUid,
    });
    console.log("SUCCESS!");

    console.log("Attempting to write to notifications...");
    const { addDoc, collection } = await import('firebase/firestore');
    await addDoc(collection(db, 'notifications'), {
      recipientUid: newUid,
      type: 'welcome',
      title: 'Welcome!',
    });
    console.log("SUCCESS!");
  } catch(e) {
    console.error("FAIL:", e);
  }
  process.exit(0);
}

testPerm();
