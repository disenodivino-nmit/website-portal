import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { submitJoinRequest, presidentFinalAccept } from './src/services/requestService.js';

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

async function testAccept() {
  try {
    const cred = await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
    console.log("Logged in as President:", cred.user.uid);
    
    console.log("Submitting test request...");
    const reqId = await submitJoinRequest({
      name: 'Test Member',
      email: 'test@example.com',
      usn: '1TEST123',
      branch: 'AIML',
      semester: 1,
      domain: 'Tech'
    });
    console.log("Request created:", reqId);

    console.log("Accepting request...");
    await presidentFinalAccept(cred.user.uid, reqId);
    console.log("Acceptance complete!");
    
    process.exit(0);
  } catch(e) {
    console.error("FATAL ERROR:", e);
    process.exit(1);
  }
}

testAccept();
