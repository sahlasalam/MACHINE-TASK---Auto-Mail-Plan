import { getFirestore } from '../config/firestore.js';

const COLLECTION = 'recipients';

export async function listRecipients(userId, filters = {}) {
  const db = getFirestore();
  let query = db.collection(COLLECTION).where('userId', '==', userId);

  if (filters.tag) {
    query = query.where('tags', 'array-contains', filters.tag);
  }
  if (filters.email) {
    query = query.where('email', '==', filters.email);
  }
  if (filters.name) {
    query = query.where('name', '>=', filters.name).where('name', '<=', filters.name + '\uf8ff');
  }

  const snapshot = await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function createRecipient(userId, body) {
  const db = getFirestore();
  const ref = db.collection(COLLECTION).doc();
  const now = new Date();
  const data = {
    userId,
    email: body.email || '',
    name: body.name || '',
    tags: Array.isArray(body.tags) ? body.tags : [],
    signupAt: body.signupAt ? new Date(body.signupAt) : now,
    createdAt: now,
    updatedAt: now,
  };
  await ref.set(data);
  return { id: ref.id, ...data };
}

export async function updateRecipient(id, userId, body) {
  const db = getFirestore();
  const doc = await db.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return null;
  if (doc.data().userId !== userId) return null;
  const allowed = ['email', 'name', 'tags', 'signupAt'];
  const update = { updatedAt: new Date() };
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }
  if (update.tags && !Array.isArray(update.tags)) update.tags = [];
  await db.collection(COLLECTION).doc(id).update(update);
  const updated = await db.collection(COLLECTION).doc(id).get();
  return { id: updated.id, ...updated.data() };
}
