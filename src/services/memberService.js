import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit, serverTimestamp, writeBatch, setDoc,
  onSnapshot, startAfter, getCountFromServer
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, functions, firebaseConfig } from '../config/firebase';
import { ROLES, MEMBER_STATUS, DOMAIN_LABELS } from '../config/constants';
import { logActivity } from './activityService';

// ---- Add Member Manually (President Only) ----
export async function manuallyAddMember(actorUid, data) {
  try {
    const createMemberFn = httpsCallable(functions, 'createMemberAccount');
    const result = await createMemberFn({
      email: data.email,
      usn: data.usn,
      name: data.displayName,
      domain: data.domain,
      branch: data.branch,
      semester: data.semester,
    });
    // Cloud function forces role='member' and position='Member', so we update them immediately if they differ
    const newUid = result.data?.uid;
    if (newUid && (data.role !== ROLES.MEMBER || data.position !== 'Member')) {
      await updateDoc(doc(db, 'members', newUid), {
        role: data.role || ROLES.MEMBER,
        position: data.position || 'Member'
      });
    }

    await logActivity(actorUid, 'member_manually_added', newUid || 'new_member', `Manually added member ${data.displayName}`);
    return result.data;
  } catch (error) {
    console.warn("Cloud Function failed:", error.code, error.message);
    if (error.code === 'functions/not-found' || error.code === 'functions/unavailable' || error.code === 'functions/internal' || error.message?.toLowerCase().includes('internal') || error.message?.includes('not found')) {
      // Fallback if cloud functions not available or throwing internal CORS/missing errors
      const username = data.usn.toLowerCase().replace(/\s/g, '');
      let newAuthUid;

      try {
        const secondaryApp = initializeApp(firebaseConfig, 'SecondaryAuthApp');
        const secondaryAuth = getAuth(secondaryApp);
        const userCredential = await createUserWithEmailAndPassword(secondaryAuth, data.email, data.usn);
        newAuthUid = userCredential.user.uid;
        await signOut(secondaryAuth);
        await deleteApp(secondaryApp);
      } catch (authError) {
        console.error("Failed to create Firebase Auth user:", authError);
        if (authError.code === 'auth/email-already-in-use') {
          console.warn("Email already in use, creating member profile without auth credentials so they can log in via Google.");
          newAuthUid = 'temp_' + data.usn.toLowerCase().replace(/\s/g, '');
        } else {
          throw new Error('Failed to generate login credentials for this user: ' + authError.message);
        }
      }
      
      await setDoc(doc(db, 'members', newAuthUid), {
        uid: newAuthUid.startsWith('temp_') ? null : newAuthUid,
        email: data.email,
        usn: data.usn,
        displayName: data.displayName,
        domain: data.domain,
        branch: data.branch || '',
        semester: data.semester || '',
        role: data.role || ROLES.MEMBER,
        status: MEMBER_STATUS.ACTIVE,
        position: data.position || 'Member',
        username: username,
        firstLogin: true,
        bio: '',
        github: '',
        linkedin: '',
        website: '',
        instagram: '',
        status_message: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        manuallyAdded: true,
      });

      await setDoc(doc(db, 'usernames', username), {
        username: username,
        email: data.email,
        uid: newAuthUid,
        createdAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'notifications'), {
        recipientUid: newAuthUid,
        type: 'welcome',
        title: 'Welcome to Diseño Divino!',
        message: `Your account has been manually created. Please log in with your email and USN as your initial password, then change your password immediately.`,
        relatedId: null,
        link: '/dashboard',
        read: false,
        createdAt: serverTimestamp(),
      });

      await logActivity(actorUid, 'member_manually_added_fallback', newAuthUid, `Manually added member profile and auth account (client side)`);
      
      return { uid: newAuthUid };
    }
    throw error;
  }
}

// ---- Get all members (President) ----
export async function getAllMembers(domainFilter = null) {
  let q = collection(db, 'members');
  if (domainFilter) {
    q = query(q, where('domain', '==', domainFilter));
  }
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ---- Get members by domain (Domain Head) ----
export async function getMembersByDomain(domain) {
  const q = query(collection(db, 'members'), where('domain', '==', domain));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ---- Get public member list (Normal Members) ----
// Returns only: name, position, domain, semester
export async function getPublicMemberList() {
  const snap = await getDocs(query(collection(db, 'members'), where('status', '==', MEMBER_STATUS.ACTIVE)));
  return snap.docs.map(d => {
    const data = d.data();
    return {
      id: d.id,
      displayName: data.displayName,
      position: data.position,
      domain: data.domain,
      semester: data.semester,
    };
  });
}

// ---- Get single member ----
export async function getMember(uid) {
  const snap = await getDoc(doc(db, 'members', uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

// ---- Subscribe to member data (real-time) ----
export function subscribeMember(uid, callback) {
  return onSnapshot(doc(db, 'members', uid), (snap) => {
    if (snap.exists()) {
      callback({ id: snap.id, ...snap.data() });
    } else {
      callback(null);
    }
  });
}

// ---- Update member profile (self-edit, personal fields only) ----
export async function updateMemberProfile(uid, updates) {
  const allowedFields = [
    'displayName', 'bio', 'status_message', 'github', 'linkedin',
    'website', 'instagram', 'twitter', 'photoURL'
  ];
  const safeUpdates = {};
  for (const key of allowedFields) {
    if (key in updates) safeUpdates[key] = updates[key];
  }
  safeUpdates.updatedAt = serverTimestamp();
  await updateDoc(doc(db, 'members', uid), safeUpdates);
}

// ---- Edit member (President full edit, Domain Head limited) ----
export async function editMember(actorUid, actorRole, memberUid, updates) {
  const allowedByHead = ['branch', 'domain', 'semester', 'position'];
  const allowedByPresident = [
    'displayName', 'position', 'domain', 'branch', 'semester',
    'bio', 'github', 'linkedin', 'website', 'instagram'
  ];

  let safeUpdates = {};
  const allowed = actorRole === ROLES.PRESIDENT ? allowedByPresident : allowedByHead;
  for (const key of allowed) {
    if (key in updates) safeUpdates[key] = updates[key];
  }
  safeUpdates.updatedAt = serverTimestamp();

  await updateDoc(doc(db, 'members', memberUid), safeUpdates);
  await logActivity(actorUid, 'member_edited', memberUid, `Member profile updated`);
}

// ---- Disable member (via Cloud Function for Firebase Auth) ----
// This updates Firestore status; Firebase Auth disable handled server-side
export async function setMemberStatus(actorUid, memberUid, newStatus) {
  if (actorUid === memberUid) {
    throw new Error('You cannot change your own account status.');
  }
  await updateDoc(doc(db, 'members', memberUid), {
    status: newStatus,
    updatedAt: serverTimestamp(),
  });
  const action = newStatus === MEMBER_STATUS.DISABLED ? 'member_disabled' : 'member_enabled';
  await logActivity(actorUid, action, memberUid, `Member ${newStatus}`);
}

// ---- Delete member (President only) ----
export async function deleteMember(actorUid, memberUid) {
  if (actorUid === memberUid) {
    throw new Error('You cannot delete your own account.');
  }
  
  const memberSnap = await getDoc(doc(db, 'members', memberUid));
  if (memberSnap.exists()) {
    const data = memberSnap.data();
    if (data.username) {
      try {
        await deleteDoc(doc(db, 'usernames', data.username));
      } catch (err) {
        console.warn('Could not delete username doc', err);
      }
    }
    
    // Also delete their join request so they can re-apply if needed
    if (data.createdFromRequest) {
      try {
        await deleteDoc(doc(db, 'joinRequests', data.createdFromRequest));
      } catch (err) {
        console.warn('Could not delete original joinRequest doc', err);
      }
    }
    
    // Fallback: search for any other joinRequests with this email and delete them
    // so they are never blocked from reapplying if we wipe their profile
    try {
      const qEmail = query(collection(db, 'joinRequests'), where('email', '==', data.email));
      const emailSnap = await getDocs(qEmail);
      for (const d of emailSnap.docs) await deleteDoc(d.ref);

      if (data.gmail) {
        const qGmail = query(collection(db, 'joinRequests'), where('gmail', '==', data.gmail));
        const gmailSnap = await getDocs(qGmail);
        for (const d of gmailSnap.docs) await deleteDoc(d.ref);
      }
    } catch (err) {
      console.warn('Could not query and delete related joinRequests by email', err);
    }
  }
  
  await deleteDoc(doc(db, 'members', memberUid));
  await logActivity(actorUid, 'member_deleted', memberUid, `Member deleted from system`);
}

// ---- Promote / Demote ----
export async function changeMemberRole(actorUid, memberUid, newRole, newDomain = null) {
  if (actorUid === memberUid) {
    throw new Error('You cannot change your own role.');
  }

  const updates = {
    role: newRole,
    updatedAt: serverTimestamp(),
  };
  if (newDomain !== null) updates.domain = newDomain;

  await updateDoc(doc(db, 'members', memberUid), updates);
  await logActivity(actorUid, 'member_role_changed', memberUid, `Role changed to ${newRole}`);
}

// ---- Real-time members listener (for live updates) ----
export function subscribeMembers(callback, domainFilter = null) {
  let q;
  if (domainFilter) {
    q = query(collection(db, 'members'), where('domain', '==', domainFilter));
  } else {
    q = collection(db, 'members');
  }
  return onSnapshot(q, (snap) => {
    const members = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    callback(members);
  }, (err) => {
    console.error("subscribeMembers error:", err);
    callback([]);
  });
}
