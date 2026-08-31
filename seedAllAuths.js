import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, updateDoc, doc, setDoc, deleteDoc } from 'firebase/firestore';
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

async function seedAllAuths() {
  try {
    const cred = await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
    console.log("Logged in as President:", cred.user.uid);
    
    const snap = await getDocs(collection(db, 'members'));
    let count = 0;
    for (const d of snap.docs) {
      const data = d.data();
      
      // We skip the president
      if (data.role === 'president' || data.email === 'diseno.divino@nmit.ac.in') continue;

      console.log(`Processing member: ${data.displayName} (${data.email})`);
      
      try {
        const secondaryApp = initializeApp(firebaseConfig, 'SecondaryAuthApp' + count++);
        const secondaryAuth = getAuth(secondaryApp);
        
        let newAuthUid;
        let finalEmail = data.email;
        let password = 'password123';
        
        try {
          const userCredential = await createUserWithEmailAndPassword(secondaryAuth, finalEmail, password);
          newAuthUid = userCredential.user.uid;
          console.log(`  -> Created auth account: ${newAuthUid}`);
        } catch (authErr) {
          if (authErr.code === 'auth/email-already-in-use') {
            console.log(`  -> Auth account already exists for ${finalEmail}. Using fallback email...`);
            
            // Append .new to email to create a fresh account
            finalEmail = finalEmail.replace('@', '.new@');
            const userCredential2 = await createUserWithEmailAndPassword(secondaryAuth, finalEmail, password);
            newAuthUid = userCredential2.user.uid;
            console.log(`  -> Created fallback auth account: ${newAuthUid} with email ${finalEmail}`);
          } else {
            throw authErr;
          }
        }
        
        // Ensure their document has the correct UID, USN (password), and username mapping exists
        const username = (data.username || data.usn?.toLowerCase().replace(/\s/g, '') || finalEmail.split('@')[0].replace(/[^a-z0-9]/g, ''));
        
        console.log(`  -> Migrating document from ${d.id} to ${newAuthUid}`);
        
        await setDoc(doc(db, 'members', newAuthUid), {
          ...data,
          email: finalEmail,
          uid: newAuthUid,
          username: username,
          usn: password // Resetting their USN explicitly to password123 so the frontend password-change logic works smoothly
        });
        
        await setDoc(doc(db, 'usernames', username), {
          username: username,
          email: finalEmail,
          uid: newAuthUid
        });
        
        // Delete old doc if it's different
        if (d.id !== newAuthUid) {
          await deleteDoc(doc(db, 'members', d.id));
        }
        
      } catch(e) {
        console.error(`  -> Failed for ${data.email}:`, e.message);
      }
    }
    console.log("Done seeding all auth accounts!");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}

seedAllAuths();
