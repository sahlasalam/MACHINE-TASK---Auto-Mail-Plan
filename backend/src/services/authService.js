import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getFirestore } from '../config/firestore.js';
import { config } from '../config/index.js';

const SALT_ROUNDS = 10;

export async function register(email, password) {
  const db = getFirestore();
  const usersRef = db.collection('users');

  const existing = await usersRef.where('email', '==', email).limit(1).get();
  if (!existing.empty) {
    const err = new Error('Email already registered');
    err.statusCode = 400;
    throw err;
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
  const docRef = usersRef.doc();
  await docRef.set({
    email,
    passwordHash: hashedPassword,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const userId = docRef.id;
  const token = jwt.sign(
    { userId, email },
    config.jwtSecret,
    { expiresIn: '7d' }
  );

  return { userId, email, token };
}

export async function login(email, password) {
  const db = getFirestore();
  const snapshot = await db.collection('users').where('email', '==', email).limit(1).get();

  if (snapshot.empty) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const doc = snapshot.docs[0];
  const user = { id: doc.id, ...doc.data() };
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = jwt.sign(
    { userId: user.id, email: user.email },
    config.jwtSecret,
    { expiresIn: '7d' }
  );

  return { userId: user.id, email: user.email, token };
}
