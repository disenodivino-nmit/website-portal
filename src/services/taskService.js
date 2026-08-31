import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDocs,
  query, where, orderBy, serverTimestamp, onSnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { TASK_STATUS, ROLES } from '../config/constants';
import { createNotification } from './notificationService';
import { logActivity } from './activityService';

// ---- Subscribe to user's tasks (real-time) ----
export function subscribeTasks(uid, callback) {
  const q = query(
    collection(db, 'todos'),
    where('assignedTo', '==', uid)
  );
  return onSnapshot(q, (snap) => {
    let tasks = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    tasks.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });
    callback(tasks);
  }, (err) => {
    console.error("subscribeTasks error:", err);
    callback([]);
  });
}

// ---- Subscribe to tasks created BY user (their assigned tasks) ----
export function subscribeCreatedTasks(uid, callback) {
  const q = query(
    collection(db, 'todos'),
    where('createdBy', '==', uid),
    where('type', '==', 'assigned')
  );
  return onSnapshot(q, (snap) => {
    let tasks = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    tasks.sort((a, b) => {
      const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
      const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
      return timeB - timeA;
    });
    callback(tasks);
  }, (err) => {
    console.error("subscribeCreatedTasks error:", err);
    callback([]);
  });
}

// ---- Add personal task ----
export async function addPersonalTask(uid, description, dueDate = null) {
  if (!description.trim()) throw new Error('Task description cannot be empty');

  const docRef = await addDoc(collection(db, 'todos'), {
    assignedTo: uid,
    createdBy: uid,
    type: 'personal',
    description: description.trim(),
    status: TASK_STATUS.PENDING,
    dueDate: dueDate || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

// ---- Assign task to member ----
export async function assignTask(actorUid, actorRole, actorDomain, assigneeUid, assigneeDomain, description, dueDate) {
  if (!description.trim()) throw new Error('Task description cannot be empty');

  // Domain Head can only assign within own domain
  if (actorRole === ROLES.DOMAIN_HEAD && actorDomain !== assigneeDomain) {
    throw new Error('You can only assign tasks to members of your own domain.');
  }

  const docRef = await addDoc(collection(db, 'todos'), {
    assignedTo: assigneeUid,
    createdBy: actorUid,
    type: 'assigned',
    description: description.trim(),
    status: TASK_STATUS.PENDING,
    dueDate: dueDate || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Send notification to assignee
  await createNotification(assigneeUid, {
    type: 'task_assigned',
    title: 'New Task Assigned',
    message: `You have been assigned a new task: "${description.substring(0, 60)}${description.length > 60 ? '...' : ''}"`,
    relatedId: docRef.id,
    link: '/dashboard/todos',
  });

  await logActivity(actorUid, 'task_assigned', assigneeUid, `Task assigned: ${description.substring(0, 50)}`);
  return docRef.id;
}

// ---- Complete task ----
export async function completeTask(uid, taskId) {
  const taskRef = doc(db, 'todos', taskId);
  await updateDoc(taskRef, {
    status: TASK_STATUS.COMPLETED,
    completedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  await logActivity(uid, 'task_completed', taskId, 'Task marked complete');
}

// ---- Undo complete task ----
export async function uncompleteTask(uid, taskId) {
  const taskRef = doc(db, 'todos', taskId);
  await updateDoc(taskRef, {
    status: TASK_STATUS.PENDING,
    completedAt: null,
    updatedAt: serverTimestamp(),
  });
}

// ---- Delete task ----
export async function deleteTask(uid, taskId) {
  const taskRef = doc(db, 'todos', taskId);
  // Soft delete
  await updateDoc(taskRef, {
    status: TASK_STATUS.DELETED,
    deletedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}
