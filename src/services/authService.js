import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  confirmPasswordReset,
  verifyPasswordResetCode,
  linkWithPopup,
  fetchSignInMethodsForEmail,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  signOut
} from 'firebase/auth';
import {
  doc, getDoc, query, collection, where, limit, getDocs, updateDoc, serverTimestamp, setDoc
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions } from '../config/firebase';

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// ---- Username lookup via Cloud Function (works for unauthenticated users) ----
async function getEmailByUsername(username) {
  try {
    const resolveUsernameFn = httpsCallable(functions, 'resolveUsername');
    const result = await resolveUsernameFn({ username: username.toLowerCase().trim() });
    return result.data.email || null;
  } catch (error) {
    console.warn('resolveUsername Cloud Function failed or unavailable, falling back to direct query:', error.code || error.message);
    try {
      const usernamesRef = collection(db, 'usernames');
      const q = query(usernamesRef, where('username', '==', username.toLowerCase().trim()), limit(1));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return snap.docs[0].data().email;
      }
      return null;
    } catch (fallbackError) {
      console.error('Fallback username query also failed:', fallbackError);
      return null;
    }
  }
}

// ---- Email/Password Login ----
export async function loginWithEmailOrUsername(identifier, password) {
  let email = identifier;

  // Check if identifier is not an email (no @)
  if (!identifier.includes('@')) {
    const found = await getEmailByUsername(identifier);
    if (!found) {
      throw new Error('Username not found. Please check your username or use your email.');
    }
    email = found;
  }

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return credential;
  } catch (error) {
    throw mapAuthError(error);
  }
}

// ---- Google Sign-In ----
export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;

    // Check if this Google account maps to an existing member
    const [emailSnap, gmailSnap] = await Promise.all([
      getDocs(query(collection(db, 'members'), where('email', '==', user.email), limit(1))),
      getDocs(query(collection(db, 'members'), where('gmail', '==', user.email), limit(1)))
    ]);

    if (emailSnap.empty && gmailSnap.empty) {
      // Unknown Google account — sign them out, deny access
      await signOut(auth);
      throw new Error(
        'This Google account is not registered as a club member. ' +
        'Only approved members can access the portal.'
      );
    }

    // Member exists — check if UIDs match
    const memberDoc = !emailSnap.empty ? emailSnap.docs[0] : gmailSnap.docs[0];
    const memberData = memberDoc.data();

    // If member document ID doesn't match (because it was keyed by the Email/Password UID or temp UID),
    // we MUST migrate their member document to their new Google UID so that security rules (which rely on request.auth.uid) work.
    if (memberDoc.id !== user.uid) {
      try {
        console.log("Migrating member to Google UID:", user.uid);
        // Create new document under Google UID
        await setDoc(doc(db, 'members', user.uid), {
          ...memberData,
          uid: user.uid,
          googleLinked: true,
          firstLogin: false, // Google users don't need to change USN password
          updatedAt: serverTimestamp(),
        });
        
        // Note: The old document remains but is effectively orphaned.
        // In a production environment with Cloud Functions, we would delete it and update references.
      } catch (e) {
        console.warn('Could not migrate member to new UID. They may experience permission issues.', e);
      }
    } else if (memberData.firstLogin) {
      // They are correctly matched, but firstLogin is still true. Clear it since they used Google.
      try {
        await updateDoc(doc(db, 'members', user.uid), {
          firstLogin: false,
          updatedAt: serverTimestamp(),
        });
      } catch (e) {
        console.warn('Could not clear firstLogin flag:', e);
      }
    }

    return result;
  } catch (error) {
    if (error.code === 'auth/account-exists-with-different-credential') {
      throw new Error(
        'An account already exists with this email using a different sign-in method. ' +
        'Please sign in with your email and password first.'
      );
    }
    if (error.code) {
      throw mapAuthError(error);
    }
    throw error;
  }
}

// ---- Forgot Password ----
export async function sendPasswordReset(email) {
  try {
    await sendPasswordResetEmail(auth, email, {
      url: `${window.location.origin}/login`,
    });
  } catch (error) {
    throw mapAuthError(error);
  }
}

// ---- Verify Reset Code ----
export async function verifyResetCode(oobCode) {
  try {
    const email = await verifyPasswordResetCode(auth, oobCode);
    return email;
  } catch (error) {
    throw mapAuthError(error);
  }
}

// ---- Confirm Password Reset ----
export async function confirmReset(oobCode, newPassword) {
  try {
    await confirmPasswordReset(auth, oobCode, newPassword);
  } catch (error) {
    throw mapAuthError(error);
  }
}

// ---- First-Login Password Change ----
export async function changePassword(currentPassword, newPassword) {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');

  try {
    // Re-authenticate first
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);

    // Update password
    await updatePassword(user, newPassword);

    // Mark firstLogin = false in Firestore
    const memberRef = doc(db, 'members', user.uid);
    await updateDoc(memberRef, {
      firstLogin: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    throw mapAuthError(error);
  }
}

// ---- Request Password Reset from Profile ----
export async function requestProfilePasswordReset() {
  const user = auth.currentUser;
  if (!user || !user.email) throw new Error('Not authenticated');

  try {
    await sendPasswordResetEmail(auth, user.email, {
      url: `${window.location.origin}/login`,
    });
  } catch (error) {
    throw mapAuthError(error);
  }
}

// ---- Map Firebase errors to friendly messages ----
function mapAuthError(error) {
  const errorMessages = {
    'auth/invalid-credential': 'Invalid email/username or password.',
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/user-disabled': 'This account has been disabled. Please contact the club president.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Please check your connection.',
    'auth/popup-closed-by-user': 'Sign-in popup was closed. Please try again.',
    'auth/cancelled-popup-request': 'Sign-in cancelled.',
    'auth/account-exists-with-different-credential': 
      'An account already exists with this email. Please use your email and password.',
    'auth/invalid-action-code': 'This reset link is invalid or has expired.',
    'auth/expired-action-code': 'This reset link has expired. Please request a new one.',
    'auth/requires-recent-login': 'Please sign in again before making this change.',
  };

  const message = errorMessages[error.code] || error.message || 'An unexpected error occurred.';
  const err = new Error(message);
  err.code = error.code;
  return err;
}
