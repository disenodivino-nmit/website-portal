import {
  collection, doc, addDoc, updateDoc, getDocs, getDoc,
  query, where, orderBy, serverTimestamp, onSnapshot
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { EVENT_VISIBILITY, ROLES } from '../config/constants';
import { createNotification } from './notificationService';
import { logActivity } from './activityService';

// ---- Subscribe to events ----
export function subscribeEvents(userRole, callback) {
  let q;
  if (userRole === ROLES.PRESIDENT || userRole === ROLES.DOMAIN_HEAD || userRole === ROLES.MEMBER) {
    // Authenticated users see all events
    q = query(collection(db, 'events'));
  } else {
    // Public: only PUBLIC events
    q = query(
      collection(db, 'events'),
      where('visibility', '==', EVENT_VISIBILITY.PUBLIC)
    );
  }
  return onSnapshot(q, (snap) => {
    let events = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    events.sort((a, b) => {
      const dateA = new Date(a.eventDate).getTime();
      const dateB = new Date(b.eventDate).getTime();
      return dateA - dateB;
    });
    callback(events);
  }, (error) => {
    console.error("subscribeEvents error:", error);
    callback([]);
  });
}

// ---- Get public events (for home page) ----
export async function getPublicEvents() {
  const q = query(
    collection(db, 'events'),
    where('visibility', '==', EVENT_VISIBILITY.PUBLIC),
    where('status', '==', 'upcoming')
  );
  const snap = await getDocs(q);
  let events = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  events.sort((a, b) => {
    const dateA = new Date(a.eventDate).getTime();
    const dateB = new Date(b.eventDate).getTime();
    return dateA - dateB;
  });
  return events;
}

const MOCK_EVENTS = [
  {
    id: 'mock-1',
    title: 'Race to Innovate 2.0',
    description: 'Anaadyanta • Geekmayhem 2026',
    eventDate: '2026-03-01',
    duration: '2 days',
    status: 'upcoming',
    visibility: 'public'
  },
  {
    id: 'mock-2',
    title: 'NMIT Sparklab 2025',
    description: '30-Hour Designathon',
    eventDate: '2025-03-15',
    duration: '30 hours',
    status: 'concluded',
    visibility: 'public'
  },
  {
    id: 'mock-3',
    title: 'Figma Unplugged',
    description: '1-Day Figma Workshop',
    eventDate: '2025-08-22',
    duration: '1 day',
    status: 'concluded',
    visibility: 'public'
  },
  {
    id: 'mock-4',
    title: 'Race to Innovate',
    description: 'Anaadyanta • Geekmayhem',
    eventDate: '2025-11-08',
    duration: '2 days',
    status: 'concluded',
    visibility: 'public'
  }
];

// ---- Get all public events (upcoming + concluded) for home page tabs ----
export async function getPublicEventsAll() {
  try {
    const q = query(
      collection(db, 'events'),
      where('visibility', '==', EVENT_VISIBILITY.PUBLIC)
    );
    const snap = await getDocs(q);
    let fetched = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    fetched.sort((a, b) => {
      const dateA = new Date(a.eventDate).getTime();
      const dateB = new Date(b.eventDate).getTime();
      return dateB - dateA;
    });
    return [...MOCK_EVENTS, ...fetched];
  } catch (error) {
    console.error("Firebase error, returning mock events", error);
    return MOCK_EVENTS;
  }
}


// ---- Create event (President only) ----
export async function createEvent(actorUid, eventData) {
  const { title, description, eventDate, eventTime, location, visibility, registrationLink } = eventData;

  if (!title?.trim()) throw new Error('Event title is required');
  if (!eventDate) throw new Error('Event date is required');

  const docRef = await addDoc(collection(db, 'events'), {
    title: title.trim(),
    description: description?.trim() || '',
    eventDate,
    eventTime: eventTime || '',
    location: location?.trim() || '',
    visibility: visibility || EVENT_VISIBILITY.MEMBERS_ONLY,
    registrationLink: registrationLink?.trim() || '',
    status: 'upcoming',
    createdBy: actorUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  // Notify all active members
  await notifyAllMembers({
    type: 'new_event',
    title: 'New Event Announced',
    message: `${title} has been announced. ${eventDate}`,
    relatedId: docRef.id,
    link: '/dashboard/events',
  });

  await logActivity(actorUid, 'event_created', docRef.id, `Event created: ${title}`);
  return docRef.id;
}

// ---- Mark event as done (President only) ----
export async function markEventDone(actorUid, eventId) {
  const eventRef = doc(db, 'events', eventId);
  const snap = await getDoc(eventRef);
  if (!snap.exists()) throw new Error('Event not found');

  await updateDoc(eventRef, {
    status: 'concluded',
    concludedAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await logActivity(actorUid, 'event_concluded', eventId, `Event marked as concluded`);

  // Notify members
  const data = snap.data();
  await notifyAllMembers({
    type: 'event_concluded',
    title: 'Event Concluded',
    message: `"${data.title}" has been marked as concluded.`,
    relatedId: eventId,
    link: '/dashboard/events',
  });
}

async function notifyAllMembers(notificationData) {
  try {
    const snap = await getDocs(query(
      collection(db, 'members'),
      where('status', '==', 'active')
    ));
    const batch = [];
    for (const memberDoc of snap.docs) {
      batch.push(createNotification(memberDoc.id, notificationData));
    }
    await Promise.allSettled(batch);
  } catch (e) {
    console.error('Notification batch error:', e);
  }
}
