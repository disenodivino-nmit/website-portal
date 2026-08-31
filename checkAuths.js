import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc, updateDoc } from 'firebase/firestore';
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

async function checkAuths() {
  try {
    const cred = await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
    console.log("Logged in as President:", cred.user.uid);
    
    const snap = await getDocs(collection(db, 'members'));
    for (const d of snap.docs) {
      const data = d.data();
      if (data.role === 'president') continue;

      console.log(`\n--- ${data.displayName} ---`);
      console.log(`Doc ID: ${d.id}`);
      console.log(`Doc UID field: ${data.uid}`);
      console.log(`USN (password): ${data.usn}`);
      console.log(`Username: ${data.username}`);

      // We need to use the admin SDK or client SDK to see if Auth user UID matches
      // But we can't easily fetch user by email without Admin SDK.
      // Wait, let's just attempt to log in as them using their USN!
      
      const secondaryApp = initializeApp(firebaseConfig, 'TestApp_' + d.id);
      const secondaryAuth = getAuth(secondaryApp);
      
      try {
        const testLogin = await signInWithEmailAndPassword(secondaryAuth, data.email, data.usn || 'password123');
        console.log(`Login SUCCESS: Auth UID = ${testLogin.user.uid}`);
        
        if (testLogin.user.uid !== data.uid) {
           console.log(`MISMATCH! Doc UID is ${data.uid} but Auth UID is ${testLogin.user.uid}`);
           // Fix it!
           await updateDoc(doc(db, 'members', d.id), { uid: testLogin.user.uid });
           
           const username = data.username || data.usn.toLowerCase().replace(/\s/g, '');
           await setDoc(doc(db, 'usernames', username), {
             username: username,
             email: data.email,
             uid: testLogin.user.uid
           });
           console.log(`Fixed Doc UID and Username mapping!`);
        } else {
           console.log(`UID matches!`);
        }
      } catch (e) {
        console.log(`Login FAILED: ${e.code} - ${e.message}`);
      }
    }
    
    console.log("\nDone!");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

checkAuths();
