import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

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

async function fixMissingAuth() {
  try {
    const cred = await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
    console.log("Logged in as President:", cred.user.uid);
    
    const snap = await getDocs(collection(db, 'members'));
    for (const d of snap.docs) {
      const data = d.data();
      if (data.uid && data.uid.startsWith('temp_')) {
        console.log(`Fixing auth for ${data.displayName} (${data.email})`);
        
        try {
          const secondaryApp = initializeApp(firebaseConfig, 'SecondaryAuthApp');
          const secondaryAuth = getAuth(secondaryApp);
          const userCredential = await createUserWithEmailAndPassword(secondaryAuth, data.email, data.usn);
          const newAuthUid = userCredential.user.uid;
          
          await updateDoc(doc(db, 'members', d.id), {
            uid: newAuthUid
          });
          
          await updateDoc(doc(db, 'usernames', data.username), {
            uid: newAuthUid
          });
          
          console.log(`Created auth account: ${newAuthUid}. Note: the old temp_ document still exists in Firestore but the new uid field is updated.`);
        } catch(e) {
          console.error(`Failed to create auth for ${data.email}:`, e.message);
        }
      }
    }
    console.log("Done fixing auth!");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

fixMissingAuth();
