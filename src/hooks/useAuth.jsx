import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import {
  doc, getDoc, setDoc, collection, query, where, limit, getDocs
} from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { ROLES, MEMBER_STATUS } from '../config/constants';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [memberData, setMemberData] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const loadMemberData = useCallback(async (firebaseUser) => {
    try {
      // Get custom claims for role (set by Cloud Functions)
      const idTokenResult = await firebaseUser.getIdTokenResult(true);
      const claims = idTokenResult.claims;
      const claimRole = claims.role || ROLES.MEMBER;
      const claimDomain = claims.domain || null;

      // Load member document from Firestore
      let memberRef = doc(db, 'members', firebaseUser.uid);
      let memberSnap = await getDoc(memberRef);

      // Fallback: If not found by UID, try finding by email or gmail (for Google Sign-in users where the document is keyed by an older UID)
      if (!memberSnap.exists() && firebaseUser.email) {
        const [emailSnap, gmailSnap] = await Promise.all([
          getDocs(query(collection(db, 'members'), where('email', '==', firebaseUser.email), limit(1))),
          getDocs(query(collection(db, 'members'), where('gmail', '==', firebaseUser.email), limit(1)))
        ]);
        if (!emailSnap.empty) {
          memberSnap = emailSnap.docs[0];
        } else if (!gmailSnap.empty) {
          memberSnap = gmailSnap.docs[0];
        }
      }

      if (memberSnap.exists()) {
        const data = memberSnap.data();

        // Check if member is disabled
        if (data.status === MEMBER_STATUS.DISABLED) {
          await firebaseSignOut(auth);
          setUser(null);
          setMemberData(null);
          setRole(null);
          setAuthError('Your account has been disabled. Please contact the club president.');
          return;
        }

        setMemberData({ id: memberSnap.id, ...data });
        // Use Firestore role as authoritative (backed by security rules)
        setRole(data.role || claimRole);
      } else {
        // Member document doesn't exist yet (possible leadership account)
        if (firebaseUser.email === 'diseno.divino@nmit.ac.in') {
          const newDoc = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: 'Srivathsa S Murthy',
            role: ROLES.PRESIDENT,
            status: MEMBER_STATUS.ACTIVE,
            username: 'diseno_divino',
            position: 'President',
            firstLogin: false,
            createdAt: new Date(),
            updatedAt: new Date(),
          };
          await setDoc(memberRef, newDoc);
          await setDoc(doc(db, 'usernames', 'diseno_divino'), {
            username: 'diseno_divino',
            email: firebaseUser.email,
            uid: firebaseUser.uid,
          });
          setMemberData({ id: firebaseUser.uid, ...newDoc });
          setRole(ROLES.PRESIDENT);
        } else {
          console.warn("Unregistered account blocked during auth state change.");
          await firebaseSignOut(auth);
          setUser(null);
          setMemberData(null);
          setRole(null);
          setAuthError('This account is not registered. Only approved members can access the portal.');
          return;
        }
      }

      setUser(firebaseUser);
      setAuthError(null);
    } catch (error) {
      console.error('Error loading member data:', error);
      setAuthError('Failed to load account information.');
      setUser(firebaseUser);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        await loadMemberData(firebaseUser);
      } else {
        setUser(null);
        setMemberData(null);
        setRole(null);
        setAuthError(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadMemberData]);

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      setUser(null);
      setMemberData(null);
      setRole(null);
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  const refreshMemberData = async () => {
    if (user) {
      await loadMemberData(user);
    }
  };

  const isPresident = useCallback(() => role === ROLES.PRESIDENT, [role]);
  const isDomainHead = useCallback(() => role === ROLES.DOMAIN_HEAD, [role]);
  const isMember = useCallback(() => role === ROLES.MEMBER, [role]);
  const isPresidentOrHead = useCallback(() => role === ROLES.PRESIDENT || role === ROLES.DOMAIN_HEAD, [role]);

  const getDomain = useCallback(() => memberData?.domain || null, [memberData]);
  const getFirstLogin = useCallback(() => memberData?.firstLogin === true, [memberData]);

  const value = {
    user,
    memberData,
    role,
    loading,
    authError,
    signOut,
    refreshMemberData,
    isPresident,
    isDomainHead,
    isMember,
    isPresidentOrHead,
    getDomain,
    getFirstLogin,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
