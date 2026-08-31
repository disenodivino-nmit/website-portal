import {
  collection, doc, addDoc, updateDoc, getDocs, deleteDoc,
  query, where, orderBy, serverTimestamp, onSnapshot, limit
} from 'firebase/firestore';
import { db } from '../config/firebase';

// ---- Subscribe to user's notifications ----
export function subscribeNotifications(uid, callback, onError) {
  const q = query(
    collection(db, 'notifications'),
    where('recipientUid', '==', uid),
    // Removed orderBy('createdAt', 'desc') to avoid requiring a composite index
    limit(100) // Slightly increased limit to make sure we have enough to sort
  );
  return onSnapshot(q, (snap) => {
    let notifications = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    // Manually sort the notifications by createdAt in descending order (newest first)
    notifications.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });
    // Return only the top 50
    callback(notifications.slice(0, 50));
  }, (error) => {
    console.error("Firebase notifications error:", error);
    if (onError) onError(error);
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
