import { initializeApp } from "firebase/app";
import { getFunctions, httpsCallable } from "firebase/functions";

const firebaseConfig = {
  apiKey: "AIzaSyBmrlWnz82joMipVj1WFCIf3PuFHb8XtiA",
  authDomain: "backend-87fb9.firebaseapp.com",
  projectId: "backend-87fb9",
  storageBucket: "backend-87fb9.firebasestorage.app",
  messagingSenderId: "303695241775",
  appId: "1:303695241775:web:962bc4df390ea44d4c1cda"
};

const app = initializeApp(firebaseConfig);
const functions = getFunctions(app, 'us-central1');
const setupInitialAccounts = httpsCallable(functions, 'setupInitialAccounts');

async function runSetup() {
  console.log("Triggering backend setup for initial accounts...");
  try {
    const result = await setupInitialAccounts();
    console.log("SUCCESS:", result.data);
  } catch (error) {
    console.error("FAILED:", error.message);
  }
  process.exit();
}

runSetup();
