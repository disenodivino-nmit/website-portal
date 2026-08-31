import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc, setDoc,
  query, where, orderBy, serverTimestamp, onSnapshot, runTransaction
} from 'firebase/firestore';
import { REQUEST_STATUS, ROLES } from '../config/constants';
import { createNotification } from './notificationService';
import { logActivity } from './activityService';
import { httpsCallable } from 'firebase/functions';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, functions, firebaseConfig } from '../config/firebase';

// ---- Public: Submit Join Request from Home Page Form ----
export async function submitJoinRequest(formData) {
  const { name, email, gmail, usn, branch, semester, domain, portfolioLink } = formData;

  // Basic validation
  if (!name?.trim()) throw new Error('Full name is required');
  if (!email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Valid college email is required');
  if (!gmail?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(gmail)) throw new Error('Valid personal gmail is required');
  if (!usn?.trim()) throw new Error('USN is required');
  if (!branch?.trim()) throw new Error('Branch is required');
  if (!semester) throw new Error('Semester is required');
  if (!domain) throw new Error('Domain selection is required');

  // Check for duplicate application by email (skip if unauthenticated / permission denied)
  try {
    const existingSnap = await getDocs(
      query(collection(db, 'joinRequests'), where('email', '==', email.toLowerCase().trim()))
    );
    const activeDuplicate = existingSnap.docs.find(d => {
      const s = d.data().status;
      return s !== REQUEST_STATUS.REJECTED && s !== 'president_rejected';
    });
    if (activeDuplicate) {
      throw new Error('An application with this email is already under review.');
    }
  } catch (error) {
    if (error.code !== 'permission-denied') {
      throw error;
    }
    console.warn('Duplicate application check skipped due to lack of read permissions (guest user).');
  }

  // Save to Firestore
  const docRef = await addDoc(collection(db, 'joinRequests'), {
    applicantName: name.trim(),
    email: email.toLowerCase().trim(),
    gmail: gmail.toLowerCase().trim(),
    usn: usn.toUpperCase().trim(),
    branch: branch.trim(),
    semester: String(semester),
    domain,
    portfolioLink: portfolioLink?.trim() || '',
    status: REQUEST_STATUS.PENDING,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Notify the domain head for this domain
  try {
    const headsSnap = await getDocs(
      query(
        collection(db, 'members'),
        where('role', '==', ROLES.DOMAIN_HEAD),
        where('domain', '==', domain),
        where('status', '==', 'active')
      )
    );
    for (const headDoc of headsSnap.docs) {
      await createNotification(headDoc.id, {
        type: 'new_join_request',
        title: 'New Application Received',
        message: `${name.trim()} has applied to join the ${domain.toUpperCase().replace('_', '/')} domain.`,
        relatedId: docRef.id,
        link: '/dashboard/requests',
      });
    }

    // Also notify the President
    const presidentSnap = await getDocs(
      query(collection(db, 'members'), where('role', '==', ROLES.PRESIDENT), where('status', '==', 'active'))
    );
    for (const presDoc of presidentSnap.docs) {
      await createNotification(presDoc.id, {
        type: 'new_join_request',
        title: 'New Club Application',
        message: `${name.trim()} applied for ${domain} domain.`,
        relatedId: docRef.id,
        link: '/dashboard/requests',
      });
    }
  } catch (notifError) {
    console.warn('Notification delivery failed (non-critical):', notifError);
  }

  return docRef.id;
}


// ---- Get requests (President = all, Head = own domain) ----
export async function getRequests(actorRole, actorDomain, statusFilter = null) {
  let q = collection(db, 'joinRequests');
  const conditions = [];

  if (actorRole !== ROLES.PRESIDENT) {
    conditions.push(where('domain', '==', actorDomain));
  }
  if (statusFilter && statusFilter !== 'all') {
    conditions.push(where('status', '==', statusFilter));
  }

  if (conditions.length > 0) {
    q = query(q, ...conditions);
  } else {
    q = query(q);
  }

  const snap = await getDocs(q);
  let requests = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  requests.sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return timeB - timeA;
  });
  return requests;
}

// ---- Subscribe to requests (real-time) ----
export function subscribeRequests(actorRole, actorDomain, callback) {
  let q;
  if (actorRole === ROLES.PRESIDENT) {
    q = query(collection(db, 'joinRequests'));
  } else {
    q = query(
      collection(db, 'joinRequests'),
      where('domain', '==', actorDomain)
    );
  }

  return onSnapshot(q, (snap) => {
    let requests = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    requests.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });
    callback(requests);
  }, (err) => {
    console.error("subscribeRequests error:", err);
    callback([]);
  });
}

// ---- Domain Head: Update request status ----
export async function updateRequestByHead(actorUid, actorDomain, requestId, newStatus) {
  const reqRef = doc(db, 'joinRequests', requestId);
  const reqSnap = await getDoc(reqRef);
  if (!reqSnap.exists()) throw new Error('Request not found');

  const reqData = reqSnap.data();
  if (reqData.domain !== actorDomain) {
    throw new Error('You are not authorized to manage requests from other domains.');
  }

  await updateDoc(reqRef, {
    status: newStatus,
    reviewedByHead: actorUid,
    reviewedByHeadAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // If accepted by head, notify president
  if (newStatus === REQUEST_STATUS.ACCEPTED_BY_HEAD) {
    await notifyPresidentOfHeadAcceptance(actorUid, requestId, reqData);
  }

  await logActivity(actorUid, `request_${newStatus}`, requestId, `Request ${newStatus} by domain head`);
}

async function notifyPresidentOfHeadAcceptance(headUid, requestId, reqData) {
  // Find president UID from members collection
  const presidentQuery = query(
    collection(db, 'members'),
    where('role', '==', ROLES.PRESIDENT)
  );
  const presidentsSnap = await getDocs(presidentQuery);

  for (const presDoc of presidentsSnap.docs) {
    await createNotification(presDoc.id, {
      type: 'request_accepted_by_head',
      title: 'Application Ready for Review',
      message: `A ${reqData.domain} application from ${reqData.applicantName} was accepted by the domain head and needs your final decision.`,
      relatedId: requestId,
      link: '/dashboard/requests',
    });
  }
}

// ---- President: Final accept (creates member account) ----
export async function presidentFinalAccept(actorUid, requestId) {
  const reqRef = doc(db, 'joinRequests', requestId);

  // Use transaction to prevent duplicate processing
  return await runTransaction(db, async (transaction) => {
    try {
      const reqSnap = await transaction.get(reqRef);
      if (!reqSnap.exists()) throw new Error('Request not found');

      const reqData = reqSnap.data();

      // Check not already processed
      if (reqData.status === REQUEST_STATUS.ACCEPTED) {
        throw new Error('This application has already been accepted.');
      }

      // Mark as accepted first (prevents race conditions)
      transaction.update(reqRef, {
        status: REQUEST_STATUS.ACCEPTED,
        acceptedByPresident: actorUid,
        acceptedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      return reqData;
    } catch (e) {
      console.error("Transaction Error:", e);
      throw e;
    }
  }).then(async (reqData) => {
    try {
      // Call Cloud Function to create Firebase account
      const createMemberFn = httpsCallable(functions, 'createMemberAccount');
      const result = await createMemberFn({
        requestId,
        email: reqData.email,
        gmail: reqData.gmail || '',
        usn: reqData.usn,
        name: reqData.applicantName,
        domain: reqData.domain,
        branch: reqData.branch,
        semester: reqData.semester,
      });

      // PATCH: Because the deployed Cloud Function might be stale (can't deploy on Spark plan),
      // it won't save the new `gmail` field. We manually patch the member document here.
      if (result.data && result.data.uid && reqData.gmail) {
        try {
          await updateDoc(doc(db, 'members', result.data.uid), {
            gmail: reqData.gmail
          });
        } catch (patchErr) {
          console.warn("Failed to patch gmail field onto new member doc:", patchErr);
        }
      }

      await logActivity(actorUid, 'member_created', requestId, `Member created from application`);
      return result.data;
    } catch (error) {
      // Fallback if Cloud Functions are not available (Spark plan / not deployed)
      if (error.code === 'functions/not-found' || error.code === 'functions/unavailable' || error.message?.includes('not found') || error.message?.includes('unavailable') || error.message?.toLowerCase().includes('internal')) {
        console.warn('createMemberAccount Cloud Function not available, running client-side fallback.');
        
        // Generate a username based on USN (lowercase, no spaces)
        const username = reqData.usn.toLowerCase().replace(/\s/g, '');
        let newAuthUid;

        try {
          // Initialize a secondary Firebase App to create the user without logging out the President
          const secondaryApp = initializeApp(firebaseConfig, 'SecondaryAuthApp');
          const secondaryAuth = getAuth(secondaryApp);
          
          // Create the Auth account (email + USN as password)
          const userCredential = await createUserWithEmailAndPassword(secondaryAuth, reqData.email, reqData.usn);
          newAuthUid = userCredential.user.uid;
          
          // Sign out of the secondary app so it doesn't persist
          await signOut(secondaryAuth);
          
          // Cleanup the secondary app
          await deleteApp(secondaryApp);
        } catch (authError) {
          console.error("Failed to create Firebase Auth user:", authError);
          if (authError.code === 'auth/email-already-in-use') {
            console.warn("Email already in use, creating member profile without auth credentials so they can log in via Google.");
            // We use a temp UID for the document, and leave the data.uid as null
            // so that authService.js can link their real Google UID upon first login
            newAuthUid = 'temp_' + reqData.usn.toLowerCase().replace(/\s/g, '');
          } else {
            throw new Error('Failed to generate login credentials for this user: ' + authError.message);
          }
        }
        
        try {
          // Create Firestore member document
          console.log("Setting member doc", newAuthUid);
          await setDoc(doc(db, 'members', newAuthUid), {
            uid: newAuthUid.startsWith('temp_') ? null : newAuthUid,
            email: reqData.email,
            gmail: reqData.gmail || '',
            usn: reqData.usn,
            displayName: reqData.applicantName,
            domain: reqData.domain,
            branch: reqData.branch || '',
            semester: reqData.semester || '',
            role: 'member',
            status: 'active',
            position: 'Member',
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
            createdFromRequest: requestId,
          });
        } catch(e) { console.error("Error setting member doc:", e); throw e; }

        try {
          // Create username lookup
          console.log("Setting username doc", username);
          await setDoc(doc(db, 'usernames', username), {
            username: username,
            email: reqData.email,
            uid: newAuthUid,
            createdAt: serverTimestamp(),
          });
        } catch(e) { console.error("Error setting username doc:", e); throw e; }

        try {
          // Send welcome notification
          console.log("Adding notification");
          await addDoc(collection(db, 'notifications'), {
            recipientUid: newAuthUid,
            type: 'welcome',
            title: 'Welcome to Diseño Divino!',
            message: `Your account has been created. Please log in with your email and USN as your initial password, then change your password immediately.`,
            relatedId: null,
            link: '/dashboard',
            read: false,
            createdAt: serverTimestamp(),
          });
        } catch(e) { console.error("Error adding notification:", e); throw e; }

        try {
          console.log("Logging activity");
          await logActivity(actorUid, 'member_created_client_fallback', requestId, `Member profile and Auth account created manually via client`);
        } catch(e) { console.error("Error logging activity:", e); throw e; }
        
        return { uid: newAuthUid };
      }
      throw error;
    }
  });
}

// ---- President: Final reject ----
export async function presidentFinalReject(actorUid, requestId) {
  const reqRef = doc(db, 'joinRequests', requestId);
  await updateDoc(reqRef, {
    status: REQUEST_STATUS.REJECTED,
    rejectedByPresident: actorUid,
    rejectedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await logActivity(actorUid, 'request_rejected_by_president', requestId, 'Final rejection');
}

// ---- Add join request (from public form webhook / manual entry) ----
export async function addJoinRequest(data) {
  const docRef = await addDoc(collection(db, 'joinRequests'), {
    ...data,
    status: REQUEST_STATUS.PENDING,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Notify domain head
  const headQuery = query(
    collection(db, 'members'),
    where('role', '==', ROLES.DOMAIN_HEAD),
    where('domain', '==', data.domain)
  );
  const headSnap = await getDocs(headQuery);
  for (const headDoc of headSnap.docs) {
    await createNotification(headDoc.id, {
      type: 'new_join_request',
      title: 'New Join Request',
      message: `${data.applicantName} has applied to join the ${data.domain} domain.`,
      relatedId: docRef.id,
      link: '/dashboard/requests',
    });
  }

  return docRef.id;
}
