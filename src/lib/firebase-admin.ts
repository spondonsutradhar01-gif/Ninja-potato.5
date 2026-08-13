import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// On Cloud Run, Application Default Credentials (no explicit key needed)
// work automatically. Vercel doesn't have that built-in Google identity, so
// there we need an explicit service account key. Set FIREBASE_SERVICE_ACCOUNT_KEY
// (the full JSON key, as one string) in your Vercel project's environment
// variables — get it from Firebase Console > Project Settings > Service
// Accounts > Generate new private key. Keep it secret; never commit it.
function buildCredential() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!raw) return undefined; // falls back to Application Default Credentials
  try {
    const parsed = JSON.parse(raw);
    return cert(parsed);
  } catch (err) {
    console.error(
      'FIREBASE_SERVICE_ACCOUNT_KEY is set but is not valid JSON. Paste the ' +
      'entire contents of the downloaded service account key file as-is.'
    );
    throw err;
  }
}

if (!getApps().length) {
  const credential = buildCredential();
  initializeApp({
    projectId: firebaseConfig.projectId,
    ...(credential ? { credential } : {}),
  });
}

const adminApp = getApp();

export const adminAuth = getAuth(adminApp);

// Same named Firestore database used by the client SDK in `firebase.ts`.
// The Admin SDK bypasses firestore.rules entirely, which is intentional:
// this is only ever imported from server.ts (never shipped to the browser),
// and it's how the customer site + the admin dashboard site share one
// source of truth for the menu, orders, and bKash payments.
export const adminDb = getFirestore(
  adminApp,
  'ai-studio-ninjapotato-4629007c-cb28-4a68-bca5-a32d8fef2a9d'
);
