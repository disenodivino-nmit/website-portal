/**
 * Diseño Divino — Firebase Cloud Functions
 * 
 * These functions run server-side with the Firebase Admin SDK,
 * which bypasses Firestore security rules. This is intentional
 * for privileged operations like account creation.
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();
const auth = admin.auth();

// ================================================================
// resolveUsername
// Public callable — resolves a username to an email for login.
// Does NOT require authentication (used on the login page).
// Returns only the email, nothing else.
// ================================================================
exports.resolveUsername = functions.https.onCall(async (data, context) => {
  const { username } = data;

  if (!username || typeof username !== 'string') {
    throw new functions.https.HttpsError('invalid-argument', 'Username is required');
  }

  const normalized = username.toLowerCase().trim();
  if (normalized.length < 2 || normalized.length > 50) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid username format');
  }

  try {
    // Look up username document
    const usernameDoc = await db.collection('usernames').doc(normalized).get();

    if (!usernameDoc.exists) {
      throw new functions.https.HttpsError('not-found', 'Username not found');
    }

    const email = usernameDoc.data().email;
    if (!email) {
      throw new functions.https.HttpsError('not-found', 'Username not found');
    }

    return { email };
  } catch (error) {
    if (error instanceof functions.https.HttpsError) throw error;
    console.error('resolveUsername error:', error);
    throw new functions.https.HttpsError('internal', 'Failed to resolve username');
  }
});

// ================================================================
// linkGoogleAccount
// Called when a member signs in with Google and needs their
// Google provider linked to their existing email/password account.
// ================================================================
exports.linkGoogleAccount = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  const { googleUid, memberEmail } = data;

  if (!googleUid || !memberEmail) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing googleUid or memberEmail');
  }

  try {
    // Find existing member by email
    let existingUser;
    try {
      existingUser = await auth.getUserByEmail(memberEmail);
    } catch (e) {
      if (e.code === 'auth/user-not-found') {
        throw new functions.https.HttpsError('not-found', 'No account found with this email');
      }
      throw e;
    }

    // If the Google UID is different from the existing account UID,
    // we need to handle this carefully
    if (existingUser.uid === googleUid) {
      // Already the same account — nothing to do
      return { success: true, uid: existingUser.uid, message: 'Account already linked' };
    }

    // The Google sign-in created a different UID. 
    // Delete the Google-created account and update the existing one
    try {
      await auth.deleteUser(googleUid);
    } catch (e) {
      // If it doesn't exist, that's fine
      if (e.code !== 'auth/user-not-found') {
        console.warn('Could not delete duplicate Google account:', e.message);
      }
    }

    return { 
      success: true, 
      uid: existingUser.uid, 
      message: 'Please sign in with your email and password, then link Google from your profile' 
    };
  } catch (error) {
    if (error instanceof functions.https.HttpsError) throw error;
    console.error('linkGoogleAccount error:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// ================================================================
// createMemberAccount
// Called by President after final approval of a join request.
// Creates Firebase Auth account, Firestore member document,
// and username mapping.
// ================================================================
exports.createMemberAccount = functions.https.onCall(async (data, context) => {
  // Verify caller is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  // Verify caller is President
  const callerDoc = await db.collection('members').doc(context.auth.uid).get();
  if (!callerDoc.exists || callerDoc.data().role !== 'president') {
    throw new functions.https.HttpsError('permission-denied', 'Only the President can create member accounts');
  }

  const { requestId, email, gmail, usn, name, domain, branch, semester } = data;

  if (!email || !usn || !name || !domain) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields: email, usn, name, domain');
  }

  try {
    // Idempotency: Check if request already has a memberUid
    if (requestId) {
      const reqDoc = await db.collection('joinRequests').doc(requestId).get();
      if (reqDoc.exists && reqDoc.data().memberUid) {
        // Already processed — return existing result
        return {
          success: true,
          uid: reqDoc.data().memberUid,
          username: usn.toLowerCase().replace(/\s/g, ''),
          message: `Account already exists for ${name}`,
          alreadyProcessed: true,
        };
      }
    }

    // Check if account already exists
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(email);
    } catch (e) {
      if (e.code !== 'auth/user-not-found') throw e;
    }

    if (!userRecord) {
      // Create Firebase Auth account
      // Initial password = USN (member must change on first login)
      userRecord = await auth.createUser({
        email: email,
        password: usn, // USN is initial password
        displayName: name,
        emailVerified: false,
      });
    }

    const uid = userRecord.uid;

    // Set custom claims for role
    await auth.setCustomUserClaims(uid, {
      role: 'member',
      domain: domain,
    });

    // Generate username from USN (lowercase, no spaces)
    const username = usn.toLowerCase().replace(/\s/g, '');

    // Check if member document already exists (idempotency)
    const existingMember = await db.collection('members').doc(uid).get();
    if (!existingMember.exists) {
      // Create member document in Firestore
      await db.collection('members').doc(uid).set({
        uid: uid,
        email: email,
        gmail: gmail || '',
        usn: usn,
        displayName: name,
        domain: domain,
        branch: branch || '',
        semester: semester || '',
        role: 'member',
        status: 'active',
        position: 'Member',
        username: username,
        firstLogin: true, // Will be set to false after first password change
        bio: '',
        github: '',
        linkedin: '',
        website: '',
        instagram: '',
        status_message: '',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        createdFromRequest: requestId,
      });
    }

    // Create username → email mapping for username login (idempotent)
    await db.collection('usernames').doc(username).set({
      username: username,
      email: email,
      uid: uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    // Update join request status to confirmed
    if (requestId) {
      await db.collection('joinRequests').doc(requestId).update({
        status: 'accepted',
        memberUid: uid,
        accountCreatedAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    // Send welcome notification (check if one already exists for idempotency)
    const existingNotif = await db.collection('notifications')
      .where('recipientUid', '==', uid)
      .where('type', '==', 'welcome')
      .limit(1)
      .get();

    if (existingNotif.empty) {
      await db.collection('notifications').add({
        recipientUid: uid,
        type: 'welcome',
        title: 'Welcome to Diseño Divino!',
        message: `Your account has been created. Please log in with your email and USN as your initial password, then change your password immediately.`,
        relatedId: null,
        link: '/dashboard',
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    return {
      success: true,
      uid: uid,
      username: username,
      message: `Account created for ${name}. Initial password is their USN.`,
    };

  } catch (error) {
    console.error('Error creating member account:', error);
    throw new functions.https.HttpsError('internal', `Failed to create member account: ${error.message}`);
  }
});

// ================================================================
// createLeadershipAccount
// Called once during initial setup to create President and 
// Domain Head accounts. Run this from Firebase Admin CLI.
// ================================================================
exports.createLeadershipAccount = functions.https.onCall(async (data, context) => {
  // Must be called from trusted context or initial setup
  // Remove this function after initial setup is complete
  
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  const { email, password, name, role, domain, username, position } = data;

  if (!email || !password || !name || !role) {
    throw new functions.https.HttpsError('invalid-argument', 'Missing required fields');
  }

  if (!['president', 'domain_head', 'member'].includes(role)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid role');
  }

  try {
    // Check if user already exists (idempotent)
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(email);
    } catch (e) {
      if (e.code !== 'auth/user-not-found') throw e;
    }

    if (!userRecord) {
      // Create Firebase Auth user
      userRecord = await auth.createUser({
        email: email,
        password: password,
        displayName: name,
      });
    }

    const uid = userRecord.uid;

    // Set custom claims
    const claims = { role };
    if (domain) claims.domain = domain;
    await auth.setCustomUserClaims(uid, claims);

    // Create member document (idempotent)
    const existingMember = await db.collection('members').doc(uid).get();
    if (!existingMember.exists) {
      await db.collection('members').doc(uid).set({
        uid: uid,
        email: email,
        displayName: name,
        role: role,
        domain: domain || null,
        status: 'active',
        position: position || (role === 'president' ? 'President' : role === 'domain_head' ? `${domain} Head` : 'Member'),
        username: username || email.split('@')[0].toLowerCase(),
        firstLogin: true,
        bio: '',
        github: '',
        linkedin: '',
        website: '',
        instagram: '',
        status_message: '',
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    // Create username mapping (idempotent)
    const usernameValue = (username || email.split('@')[0]).toLowerCase();
    await db.collection('usernames').doc(usernameValue).set({
      username: usernameValue,
      email: email,
      uid: uid,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true, uid, message: `${role} account created for ${name}` };

  } catch (error) {
    console.error('Error creating leadership account:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// ================================================================
// setMemberDisabledStatus
// Called by President to disable/enable a member's Firebase Auth account.
// This supplements the Firestore status field.
// ================================================================
exports.setMemberDisabledStatus = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  const callerDoc = await db.collection('members').doc(context.auth.uid).get();
  if (!callerDoc.exists || callerDoc.data().role !== 'president') {
    throw new functions.https.HttpsError('permission-denied', 'Only the President can disable accounts');
  }

  const { memberUid, disabled } = data;

  if (!memberUid || typeof disabled !== 'boolean') {
    throw new functions.https.HttpsError('invalid-argument', 'memberUid and disabled (boolean) required');
  }

  // Self-protection
  if (memberUid === context.auth.uid) {
    throw new functions.https.HttpsError('permission-denied', 'Cannot disable your own account');
  }

  try {
    await auth.updateUser(memberUid, { disabled });
    await db.collection('members').doc(memberUid).update({
      status: disabled ? 'disabled' : 'active',
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return { success: true, message: `Account ${disabled ? 'disabled' : 'enabled'} successfully` };
  } catch (error) {
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// ================================================================
// setCustomClaims
// Updates custom claims for role changes.
// ================================================================
exports.setCustomClaims = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Authentication required');
  }

  const callerDoc = await db.collection('members').doc(context.auth.uid).get();
  if (!callerDoc.exists || callerDoc.data().role !== 'president') {
    throw new functions.https.HttpsError('permission-denied', 'Only the President can change roles');
  }

  const { memberUid, role, domain } = data;

  if (!memberUid || !['president', 'domain_head', 'member'].includes(role)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid memberUid or role');
  }

  if (memberUid === context.auth.uid) {
    throw new functions.https.HttpsError('permission-denied', 'Cannot change your own role');
  }

  try {
    const claims = { role };
    if (domain) claims.domain = domain;
    await auth.setCustomUserClaims(memberUid, claims);

    return { success: true, message: `Claims updated: ${role}` };
  } catch (error) {
    throw new functions.https.HttpsError('internal', error.message);
  }
});

// ================================================================
// setupInitialAccounts
// One-time setup: creates President + 6 Domain Head accounts.
// Can be called via Firebase CLI or a temporary admin page.
// Idempotent — safe to run multiple times.
// ================================================================
exports.setupInitialAccounts = functions.https.onCall(async (data, context) => {
  // This function creates accounts without requiring existing auth
  // IMPORTANT: Remove or restrict this function after initial setup

  const accounts = [
    {
      email: 'diseno.divino@nmit.ac.in',
      password: 'diseno@divino2026',
      name: 'Srivathsa S Murthy',
      role: 'president',
      domain: null,
      username: 'diseno_divino',
      position: 'President',
    },
    {
      email: 'uiux.head@disenoclub.temp',
      password: 'diseno@divino2026',
      name: 'Yogesh Kumar Singh',
      role: 'domain_head',
      domain: 'uiux',
      username: 'uiux_head',
      position: 'UI/UX Head',
    },
    {
      email: 'tech.head@disenoclub.temp',
      password: 'diseno@divino2026',
      name: 'Wilfred D\'souza',
      role: 'domain_head',
      domain: 'tech',
      username: 'tech_head',
      position: 'Tech Head',
    },
    {
      email: 'graphics.head@disenoclub.temp',
      password: 'diseno@divino2026',
      name: 'Vibhas Reddy',
      role: 'domain_head',
      domain: 'graphics',
      username: 'graphics_head',
      position: 'Graphics Head',
    },
    {
      email: 'socialmedia.head@disenoclub.temp',
      password: 'diseno@divino2026',
      name: 'Aasiya Shariff',
      role: 'domain_head',
      domain: 'social_media',
      username: 'social_media_head',
      position: 'Social Media Head',
    },
    {
      email: 'prmarketing.head@disenoclub.temp',
      password: 'diseno@divino2026',
      name: 'Sahil Yadav',
      role: 'domain_head',
      domain: 'pr_marketing',
      username: 'pr_marketing_head',
      position: 'PR-Marketing & Sponsorship Head',
    },
    {
      email: 'operations.head@disenoclub.temp',
      password: 'diseno@divino2026',
      name: 'Somesh K',
      role: 'domain_head',
      domain: 'operations',
      username: 'operations_head',
      position: 'Operations Head',
    },
  ];

  const results = [];

  for (const account of accounts) {
    try {
      // Check if user already exists
      let userRecord;
      try {
        userRecord = await auth.getUserByEmail(account.email);
      } catch (e) {
        if (e.code !== 'auth/user-not-found') throw e;
      }

      if (!userRecord) {
        userRecord = await auth.createUser({
          email: account.email,
          password: account.password,
          displayName: account.name,
        });
      }

      const uid = userRecord.uid;

      // Set custom claims
      const claims = { role: account.role };
      if (account.domain) claims.domain = account.domain;
      await auth.setCustomUserClaims(uid, claims);

      // Create member document (idempotent)
      const existingMember = await db.collection('members').doc(uid).get();
      if (!existingMember.exists) {
        await db.collection('members').doc(uid).set({
          uid: uid,
          email: account.email,
          displayName: account.name,
          role: account.role,
          domain: account.domain,
          status: 'active',
          position: account.position,
          username: account.username,
          publicCoreTeam: true,
          firstLogin: true,
          bio: '',
          github: '',
          linkedin: '',
          website: '',
          instagram: '',
          status_message: '',
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }

      // Create username mapping
      await db.collection('usernames').doc(account.username).set({
        username: account.username,
        email: account.email,
        uid: uid,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      results.push({ email: account.email, role: account.role, uid, status: 'created' });
    } catch (error) {
      results.push({ email: account.email, role: account.role, status: 'error', error: error.message });
    }
  }

  return { success: true, results };
});
