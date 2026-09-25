import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  initializeAuth,
  getReactNativePersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  Auth,
  User,
  GoogleAuthProvider,
  signInWithCredential,
} from '@firebase/auth';
import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';
import {
  getFirestore,
  Firestore,
  collection,
  doc,
  getDocs,
  getDoc,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Transaction, Category, Budget } from '@/database/models';
import { useTransactionStore, useCategoryStore, useBudgetStore } from '@/store';
import {
  CloudData,
  transactionToDoc,
  categoryToDoc,
  budgetToDoc,
  docToTransaction,
  docToCategory,
  docToBudget,
} from '@/utils/firebaseSync';

import { getFirebaseConfig, getGoogleWebClientId } from '@/services/envService';

const FIREBASE_CONFIG = getFirebaseConfig();

const BATCH_SIZE = 450;

export interface CloudMeta {
  lastBackupAt: string;
  schemaVersion: number;
  counts: { transactions: number; categories: number; budgets: number };
}

export function isFirebaseConfigured(): boolean {
  return Boolean(
    FIREBASE_CONFIG.apiKey &&
    FIREBASE_CONFIG.authDomain &&
    FIREBASE_CONFIG.projectId &&
    FIREBASE_CONFIG.appId
  );
}

function getAppInstance(): FirebaseApp {
  if (getApps().length === 0) {
    if (!isFirebaseConfigured()) {
      throw new Error(
        'Firebase is not configured. Add EXPO_PUBLIC_FIREBASE_* variables to your .env file.'
      );
    }
    return initializeApp(FIREBASE_CONFIG as Record<string, string>);
  }
  return getApps()[0];
}

function getFirestoreInstance(): Firestore {
  return getFirestore(getAppInstance());
}

let authInstance: Auth | null = null;

function getAuthInstance(): Auth {
  if (!authInstance) {
    authInstance = initializeAuth(getAppInstance(), {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  }
  return authInstance;
}

export function getCurrentUser(): User | null {
  const auth = getAuthInstance();
  return auth.currentUser;
}

export function subscribeToAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(getAuthInstance(), callback);
}

export async function signUp(email: string, password: string): Promise<void> {
  await createUserWithEmailAndPassword(getAuthInstance(), email, password);
}

export async function signIn(email: string, password: string): Promise<void> {
  await signInWithEmailAndPassword(getAuthInstance(), email, password);
}

let isGoogleSigninConfigured = false;

export function configureGoogleSignIn(): void {
  if (isGoogleSigninConfigured) return;
  const webClientId = getGoogleWebClientId();
  GoogleSignin.configure({
    webClientId: webClientId || undefined,
    offlineAccess: false,
  });
  isGoogleSigninConfigured = true;
}

export async function signInWithGoogle(): Promise<User | null> {
  if (Platform.OS === 'web') {
    throw new Error('WEB_UNSUPPORTED');
  }

  const webClientId = getGoogleWebClientId();
  if (!webClientId) {
    throw new Error('CONFIG_MISSING');
  }

  configureGoogleSignIn();

  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const response = await GoogleSignin.signIn();

  if (response.type === 'cancelled') {
    return null;
  }

  const idToken = response.data.idToken;
  if (!idToken) {
    throw new Error('TOKEN_MISSING');
  }

  const credential = GoogleAuthProvider.credential(idToken);
  const userCredential = await signInWithCredential(getAuthInstance(), credential);
  return userCredential.user;
}

export { statusCodes as googleStatusCodes };

export async function signOut(): Promise<void> {
  try {
    if (Platform.OS !== 'web') {
      await GoogleSignin.signOut();
    }
  } catch {
    // Ignore error if not signed in with Google
  }
  await firebaseSignOut(getAuthInstance());
}

// ---- Firestore operations ----

function usersCollection(db: Firestore, uid: string, name: string) {
  return collection(db, 'users', uid, name);
}

async function writeInChunks(
  db: Firestore,
  uid: string,
  name: string,
  records: Array<{ id: string; data: Record<string, unknown> }>
): Promise<void> {
  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const chunk = records.slice(i, i + BATCH_SIZE);
    const batch = writeBatch(db);
    for (const record of chunk) {
      batch.set(doc(usersCollection(db, uid, name), record.id), record.data);
    }
    await batch.commit();
  }
}

export async function backupToCloud(uid: string, data: CloudData): Promise<void> {
  const db = getFirestoreInstance();
  const now = new Date().toISOString();

  const meta: CloudMeta = {
    lastBackupAt: now,
    schemaVersion: 1,
    counts: {
      transactions: data.transactions.length,
      categories: data.categories.length,
      budgets: data.budgets.length,
    },
  };

  await setDoc(doc(db, 'users', uid, 'meta', 'backup'), meta);

  await writeInChunks(
    db,
    uid,
    'transactions',
    data.transactions.map((t) => ({ id: t.id, data: transactionToDoc(t) }))
  );
  await writeInChunks(
    db,
    uid,
    'categories',
    data.categories.map((c) => ({ id: c.id, data: categoryToDoc(c) }))
  );
  await writeInChunks(
    db,
    uid,
    'budgets',
    data.budgets.map((b) => ({ id: b.id, data: budgetToDoc(b) }))
  );
}

export async function fetchCloudData(uid: string): Promise<CloudData> {
  const db = getFirestoreInstance();

  const transactionsSnapshot = await getDocs(usersCollection(db, uid, 'transactions'));
  const categoriesSnapshot = await getDocs(usersCollection(db, uid, 'categories'));
  const budgetsSnapshot = await getDocs(usersCollection(db, uid, 'budgets'));

  return {
    transactions: transactionsSnapshot.docs.map((d) => docToTransaction(d.id, d.data())),
    categories: categoriesSnapshot.docs.map((d) => docToCategory(d.id, d.data())),
    budgets: budgetsSnapshot.docs.map((d) => docToBudget(d.id, d.data())),
  };
}

export async function fetchCloudMeta(uid: string): Promise<CloudMeta | null> {
  const db = getFirestoreInstance();
  const metaDoc = await getDoc(doc(db, 'users', uid, 'meta', 'backup'));
  if (!metaDoc.exists()) return null;
  return metaDoc.data() as CloudMeta;
}

// ---- Persist restored data into SQLite stores ----

async function upsertTransactions(records: Transaction[]): Promise<void> {
  const store = useTransactionStore.getState();
  const existingIds = new Set(store.transactions.map((t) => t.id));
  for (const record of records) {
    if (existingIds.has(record.id)) {
      await store.updateTransaction(record.id, record);
    } else {
      await store.addTransaction(record);
    }
  }
}

async function upsertCategories(records: Category[]): Promise<void> {
  const store = useCategoryStore.getState();
  const existingIds = new Set(store.categories.map((c) => c.id));
  for (const record of records) {
    if (existingIds.has(record.id)) {
      await store.updateCategory(record.id, record);
    } else {
      await store.addCategory(record);
    }
  }
}

async function upsertBudgets(records: Budget[]): Promise<void> {
  const store = useBudgetStore.getState();
  const existingIds = new Set(store.budgets.map((b) => b.id));
  for (const record of records) {
    if (existingIds.has(record.id)) {
      await store.updateBudget(record.id, record);
    } else {
      await store.addBudget(record);
    }
  }
}

export async function persistRestoredData(data: CloudData): Promise<void> {
  await Promise.all([
    upsertTransactions(data.transactions),
    upsertCategories(data.categories),
    upsertBudgets(data.budgets),
  ]);
}
