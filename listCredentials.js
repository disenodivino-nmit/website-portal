import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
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

async function listCredentials() {
  await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');

  const snap = await getDocs(collection(db, 'members'));
  
  const credentials = snap.docs.map(d => {
    const data = d.data();
    let password = 'password123';
    if (data.role === 'president') {
      password = 'diseno@divino2026';
    } else if (data.usn && data.usn !== 'password123' && !data.email.includes('.new@')) {
      password = data.usn || 'password123';
    }
    
    return {
      name: data.displayName,
      role: data.role,
      domain: data.domain || 'N/A',
      username: data.username,
      email: data.email,
      password: password
    };
  });
  
  // Sort by role
  credentials.sort((a, b) => a.role.localeCompare(b.role));
  
  console.log('| Name | Role | Domain | Username | Email / Login | Assumed Password |');
  console.log('|---|---|---|---|---|---|');
  credentials.forEach(c => {
    console.log(`| ${c.name} | ${c.role} | ${c.domain} | \`${c.username}\` | \`${c.email}\` | \`${c.password}\` |`);
  });
  
  process.exit(0);
}

listCredentials();
