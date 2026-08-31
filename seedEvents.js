import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';


const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const MOCK_EVENTS = [
  {
    title: 'Race to Innovate 2.0',
    description: 'Anaadyanta • Geekmayhem 2026',
    eventDate: '2026-03-01',
    duration: '2 days',
    status: 'upcoming',
    visibility: 'public'
  },
  {
    title: 'NMIT Sparklab 2025',
    description: '30-Hour Designathon',
    eventDate: '2025-03-15',
    duration: '30 hours',
    status: 'concluded',
    visibility: 'public'
  },
  {
    title: 'Figma Unplugged',
    description: '1-Day Figma Workshop',
    eventDate: '2025-08-22',
    duration: '1 day',
    status: 'concluded',
    visibility: 'public'
  },
  {
    title: 'Race to Innovate',
    description: 'Anaadyanta • Geekmayhem',
    eventDate: '2025-11-08',
    duration: '2 days',
    status: 'concluded',
    visibility: 'public'
  }
];

async function seed() {
  try {
    const cred = await signInWithEmailAndPassword(auth, 'diseno.divino@nmit.ac.in', 'diseno@divino2026');
    console.log("Logged in as President:", cred.user.uid);
    for (const ev of MOCK_EVENTS) {
      await addDoc(collection(db, 'events'), {
        ...ev,
        createdBy: cred.user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      console.log(`Added ${ev.title}`);
    }
    console.log("Done seeding!");
    process.exit(0);
  } catch(e) {
    console.error(e);
    process.exit(1);
  }
}
seed();
