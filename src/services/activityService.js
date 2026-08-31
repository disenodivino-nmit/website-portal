import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

export async function logActivity(actorUid, action, targetId, description) {
  try {
    await addDoc(collection(db, 'activity'), {
      actorUid,
      action,
      targetId: targetId || null,
      description: description || '',
      timestamp: serverTimestamp(),
    });
  } catch (e) {
    // Non-critical — don't let activity logging failures break the main flow
    console.error('Activity log error:', e);
  }
}
