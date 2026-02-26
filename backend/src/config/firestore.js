import admin from 'firebase-admin';
import { readFileSync, existsSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let db = null;

function resolveCredentialsPath(credentialsPath) {
  if (!credentialsPath) return null;
  const baseDir = process.cwd();
  const resolved = path.resolve(baseDir, credentialsPath);
  if (existsSync(resolved)) return resolved;
  if (!resolved.toLowerCase().endsWith('.json')) {
    const withJson = resolved + '.json';
    if (existsSync(withJson)) return withJson;
  }
  return null;
}

export function initFirestore() {
  if (db) return db;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const credentialsPathRaw = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  const credentialsPath = resolveCredentialsPath(credentialsPathRaw);

  if (!projectId) {
    throw new Error('FIREBASE_PROJECT_ID is required');
  }

  if (credentialsPath) {
    const serviceAccount = JSON.parse(readFileSync(credentialsPath, 'utf8'));
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  } else if (credentialsPathRaw) {
    throw new Error(
      `Firebase credentials file not found: ${credentialsPathRaw} (tried with .json as well). ` +
      'Download the service account key from Firebase Console → Project Settings → Service accounts → Generate new private key, save the .json file in the backend folder, and set GOOGLE_APPLICATION_CREDENTIALS to its path, e.g. ./serviceAccountKey.json'
    );
  } else {
    admin.initializeApp({ projectId });
  }

  db = admin.firestore();
  return db;
}

export function getFirestore() {
  if (!db) initFirestore();
  return db;
}
