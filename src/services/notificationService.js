import {
  collection, doc, addDoc, updateDoc, getDocs, deleteDoc,
  query, where, orderBy, serverTimestamp, onSnapshot, limit
} from 'firebase/firestore';
import { db } from '../config/firebase';

// ---- Subscribe to user's notifications ----
export function subscribeNotifications(uid, callback) {
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', uid),
    orderBy('createdAt', 'desc'),
    limit(50)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  });
}

// ---- Get unread count ----
export function subscribeUnreadCount(uid, callback) {
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', uid),
    where('read', '==', false)
  );
  return onSnapshot(q, (snap) => {
    callback(snap.size);
  });
}

// ---- Create notification ----
export async function createNotification(recipientUid, data) {
  await addDoc(collection(db, 'notifications'), {
    recipientUid,
    type: data.type,
    title: data.title,
    message: data.message,
    relatedId: data.relatedId || null,
    link: data.link || null,
    read: false,
    createdAt: serverTimestamp(),
  });
}

// ---- Mark notification as read ----
export async function markNotificationRead(notificationId) {
  await updateDoc(doc(db, 'notifications', notificationId), {
    read: true,
  });
}

// ---- Mark all notifications as read ----
export async function markAllRead(uid) {
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', uid),
    where('read', '==', false)
  );
  const snap = await getDocs(q);
  const updates = snap.docs.map(d => updateDoc(d.ref, { read: true }));
  await Promise.all(updates);
}

// ---- Delete notification ----
export async function deleteNotification(notificationId) {
  await deleteDoc(doc(db, 'notifications', notificationId));
}
