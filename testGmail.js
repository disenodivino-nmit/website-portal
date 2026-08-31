import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, query, collection, where, limit, getDocs } from 'firebase/firestore';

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

async function testGmailLogin() {
  const userEmailToLoginWith = 'test.gmail@gmail.com';
  
  // Create a dummy member with this gmail
  await setDoc(doc(db, 'members', 'test_uid_gmail'), {
    uid: 'test_uid_gmail',
    email: 'college.email@college.edu',
    gmail: userEmailToLoginWith,
    role: 'member'
  });

  console.log("Member created. Now testing login logic...");

  const emailSnap = await getDocs(query(collection(db, 'members'), where('email', '==', userEmailToLoginWith), limit(1)));
  const gmailSnap = await getDocs(query(collection(db, 'members'), where('gmail', '==', userEmailToLoginWith), limit(1)));

  console.log("Found by email?", !emailSnap.empty);
  console.log("Found by gmail?", !gmailSnap.empty);

  const memberDoc = !emailSnap.empty ? emailSnap.docs[0] : (!gmailSnap.empty ? gmailSnap.docs[0] : null);

  if (memberDoc) {
    console.log("SUCCESS! Matched member:", memberDoc.data());
  } else {
    console.log("FAILED to match member.");
  }
}

testGmailLogin().then(() => process.exit(0)).catch(console.error);
