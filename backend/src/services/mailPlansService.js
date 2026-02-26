import { getFirestore } from '../config/firestore.js';

const COLLECTION = 'mailPlans';

export async function listMailPlans(userId) {
  const db = getFirestore();
  const snapshot = await db.collection(COLLECTION)
    .where('userId', '==', userId)
    .orderBy('updatedAt', 'desc')
    .get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
}

export async function getMailPlan(id, userId) {
  const db = getFirestore();
  const doc = await db.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return null;
  const data = doc.data();
  if (data.userId !== userId) return null;
  return { id: doc.id, ...data };
}

export async function createMailPlan(userId, body) {
  const db = getFirestore();
  const ref = db.collection(COLLECTION).doc();
  const now = new Date();
  const data = {
    userId,
    name: body.name ?? 'Untitled Plan',
    subject: body.subject ?? '',
    schedule: body.schedule ?? null,
    status: body.status ?? 'draft',
    nodes: body.nodes ?? [],
    edges: body.edges ?? [],
    createdAt: now,
    updatedAt: now,
  };
  await ref.set(data);
  return { id: ref.id, ...data };
}

export async function updateMailPlan(id, userId, body) {
  const db = getFirestore();
  const doc = await db.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return null;
  if (doc.data().userId !== userId) return null;
  const allowed = ['name', 'subject', 'schedule', 'status', 'nodes', 'edges'];
  const update = { updatedAt: new Date() };
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key];
  }
  await db.collection(COLLECTION).doc(id).update(update);
  return getMailPlan(id, userId);
}

export async function deleteMailPlan(id, userId) {
  const db = getFirestore();
  const doc = await db.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return false;
  if (doc.data().userId !== userId) return false;
  await db.collection(COLLECTION).doc(id).delete();
  return true;
}

export async function duplicateMailPlan(id, userId) {
  const plan = await getMailPlan(id, userId);
  if (!plan) return null;
  const { id: _id, createdAt, updatedAt, ...rest } = plan;
  return createMailPlan(userId, { ...rest, name: `${rest.name} (Copy)` });
}
