import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { AuthUser, UserSessionView } from '../types';
import { OperationType, handleFirestoreError } from './firestoreErrors';

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({ prompt: 'select_account' });

function normalizeProvider(providerId?: string | null): 'password' | 'google.com' {
  return providerId === 'google.com' ? 'google.com' : 'password';
}

export async function syncUserProfileToFirestore(user: AuthUser): Promise<void> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const safeDisplayName = (user.displayName || user.email.split('@')[0] || 'User').slice(0, 120);
  const authProvider = normalizeProvider(user.authProvider);

  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName: safeDisplayName,
        emailVerified: user.emailVerified,
        authProvider,
        lastLoginAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        email: user.email,
        displayName: safeDisplayName,
        emailVerified: user.emailVerified,
        authProvider,
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function recordUserSessionInFirestore(
  userId: string,
  session: {
    id: string;
    deviceLabel: string;
    expiresAt: string;
  }
): Promise<void> {
  const path = `users/${userId}/sessions/${session.id}`;
  const sessionRef = doc(db, 'users', userId, 'sessions', session.id);

  try {
    await setDoc(sessionRef, {
      id: session.id,
      userId,
      deviceLabel: session.deviceLabel.slice(0, 120),
      status: 'active',
      expiresAt: Timestamp.fromDate(new Date(session.expiresAt)),
      lastActiveAt: serverTimestamp(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateFirestoreSessionStatus(
  userId: string,
  sessionId: string,
  status: 'active' | 'revoked' | 'expired'
): Promise<void> {
  const path = `users/${userId}/sessions/${sessionId}`;
  const sessionRef = doc(db, 'users', userId, 'sessions', sessionId);

  try {
    const existingSnap = await getDoc(sessionRef);
    if (!existingSnap.exists()) return;
    await updateDoc(sessionRef, {
      status,
      lastActiveAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listUserSessionsFromFirestore(
  userId: string,
  currentSessionId?: string | null
): Promise<UserSessionView[]> {
  const path = `users/${userId}/sessions`;
  try {
    const q = query(
      collection(db, 'users', userId, 'sessions'),
      where('userId', '==', userId)
    );
    const snap = await getDocs(q);
    const now = Date.now();

    const items: UserSessionView[] = snap.docs.map((docSnap) => {
      const data = docSnap.data();
      const createdMs = data.createdAt?.toDate ? data.createdAt.toDate().getTime() : now;
      const lastActiveMs = data.lastActiveAt?.toDate ? data.lastActiveAt.toDate().getTime() : now;
      const expiresMs = data.expiresAt?.toDate ? data.expiresAt.toDate().getTime() : now;
      const rawStatus = data.status as 'active' | 'revoked' | 'expired';
      const status =
        rawStatus === 'active' && expiresMs <= now ? 'expired' : rawStatus;

      return {
        id: String(data.id || docSnap.id),
        deviceLabel: String(data.deviceLabel || 'Web Browser'),
        status,
        createdAt: new Date(createdMs).toISOString(),
        lastActiveAt: new Date(lastActiveMs).toISOString(),
        expiresAt: new Date(expiresMs).toISOString(),
        isCurrent: Boolean(currentSessionId && docSnap.id === currentSessionId),
      };
    });

    return items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
