import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from './firebase';
import {
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  type AppUser,
  type Category,
  type Expense,
  type UserSettings,
} from '../types';
import { toDateKey } from './analytics';

const DEMO_USER_KEY = 'piggybank_demo_user';
const DEMO_EXPENSES_KEY = 'piggybank_demo_expenses';
const DEMO_CATEGORIES_KEY = 'piggybank_demo_categories';
const DEMO_SETTINGS_KEY = 'piggybank_demo_settings';

function createSeedExpenses(): Expense[] {
  const now = new Date();
  const offsetDay = (daysAgo: number): string => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    return toDateKey(d);
  };
  const offsetMonthDay = (monthsAgo: number, day: number): string => {
    const d = new Date(now.getFullYear(), now.getMonth() - monthsAgo, day);
    return toDateKey(d);
  };

  const base = Date.now();
  return [
    { id: 'seed-1', amount: 260, categoryId: 'food', note: 'Iced oat latte & croissant', date: offsetDay(0), createdAt: base - 1000 },
    { id: 'seed-2', amount: 480, categoryId: 'transport', note: 'Cab to studio', date: offsetDay(0), createdAt: base - 2000 },
    { id: 'seed-3', amount: 1450, categoryId: 'groceries', note: 'Fresh produce & snacks', date: offsetDay(1), createdAt: base - 3000 },
    { id: 'seed-4', amount: 799, categoryId: 'bills', note: 'Cloud & music subscriptions', date: offsetDay(2), createdAt: base - 4000 },
    { id: 'seed-5', amount: 640, categoryId: 'food', note: 'Ramen dinner', date: offsetDay(2), createdAt: base - 5000 },
    { id: 'seed-6', amount: 2100, categoryId: 'shopping', note: 'Minimal desk lamp', date: offsetDay(4), createdAt: base - 6000 },
    { id: 'seed-7', amount: 520, categoryId: 'entertainment', note: 'Evening cinema tickets', date: offsetDay(5), createdAt: base - 7000 },
    { id: 'seed-8', amount: 890, categoryId: 'health', note: 'Pharmacy & vitamins', date: offsetDay(6), createdAt: base - 8000 },
    { id: 'seed-9', amount: 1850, categoryId: 'groceries', note: 'Weekly pantry restock', date: offsetDay(9), createdAt: base - 9000 },
    { id: 'seed-10', amount: 340, categoryId: 'food', note: 'Matcha & bagel', date: offsetDay(11), createdAt: base - 10000 },
    { id: 'seed-11', amount: 1200, categoryId: 'bills', note: 'Fiber internet bill', date: offsetDay(14), createdAt: base - 11000 },
    { id: 'seed-12', amount: 3400, categoryId: 'shopping', note: 'Running shoes', date: offsetMonthDay(1, 14), createdAt: base - 12000 },
    { id: 'seed-13', amount: 2200, categoryId: 'food', note: 'Weekend brunch', date: offsetMonthDay(1, 20), createdAt: base - 13000 },
    { id: 'seed-14', amount: 4100, categoryId: 'bills', note: 'Utilities & rent split', date: offsetMonthDay(2, 5), createdAt: base - 14000 },
  ];
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function getDemoUser(): AppUser | null {
  return readJson<AppUser | null>(DEMO_USER_KEY, null);
}

export function loginDemoUser(name = 'Demo User'): AppUser {
  const user: AppUser = {
    uid: 'demo-local-user',
    email: 'demo@piggybank.local',
    displayName: name,
    isDemo: true,
  };
  writeJson(DEMO_USER_KEY, user);
  if (!localStorage.getItem(DEMO_EXPENSES_KEY)) {
    writeJson(DEMO_EXPENSES_KEY, createSeedExpenses());
  }
  if (!localStorage.getItem(DEMO_CATEGORIES_KEY)) {
    writeJson(DEMO_CATEGORIES_KEY, DEFAULT_CATEGORIES);
  }
  if (!localStorage.getItem(DEMO_SETTINGS_KEY)) {
    writeJson(DEMO_SETTINGS_KEY, DEFAULT_SETTINGS);
  }
  return user;
}

export function logoutDemoUser(): void {
  localStorage.removeItem(DEMO_USER_KEY);
}

export function subscribeAuth(callback: (user: AppUser | null) => void): () => void {
  if (!isFirebaseConfigured || !auth) {
    callback(getDemoUser());
    return () => {};
  }

  return onAuthStateChanged(auth, (fbUser) => {
    if (fbUser) {
      callback({
        uid: fbUser.uid,
        email: fbUser.email ?? '',
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
        isDemo: false,
      });
    } else {
      callback(getDemoUser());
    }
  });
}

export async function signInEmail(email: string, password: string): Promise<void> {
  if (!auth) throw new Error('Firebase is not configured. Use Demo Mode or add .env keys.');
  await signInWithEmailAndPassword(auth, email, password);
}

export async function signUpEmail(email: string, password: string, name: string): Promise<void> {
  if (!auth) throw new Error('Firebase is not configured. Use Demo Mode or add .env keys.');
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (name.trim()) {
    await updateProfile(cred.user, { displayName: name.trim() });
  }
}

export async function signInGoogle(): Promise<void> {
  if (!auth || !googleProvider) {
    throw new Error('Firebase is not configured. Use Demo Mode or add .env keys.');
  }
  await signInWithPopup(auth, googleProvider);
}

export async function signOutUser(user: AppUser): Promise<void> {
  if (user.isDemo) {
    logoutDemoUser();
    return;
  }
  if (auth) {
    await signOut(auth);
  }
}

// --- Data Subscriptions & Mutations ---

export function subscribeExpenses(
  user: AppUser,
  onData: (expenses: Expense[]) => void,
  onError?: (err: Error) => void,
): () => void {
  if (user.isDemo || !db) {
    onData(readJson<Expense[]>(DEMO_EXPENSES_KEY, createSeedExpenses()));
    return () => {};
  }

  const ref = collection(db, 'users', user.uid, 'expenses');
  const q = query(ref, orderBy('date', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: Expense[] = snap.docs.map((d) => {
        const data = d.data() as Omit<Expense, 'id'>;
        return { id: d.id, ...data };
      });
      items.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
      onData(items);
    },
    (err) => onError?.(err),
  );
}

export function subscribeCategories(
  user: AppUser,
  onData: (categories: Category[]) => void,
  onError?: (err: Error) => void,
): () => void {
  if (user.isDemo || !db) {
    onData(readJson<Category[]>(DEMO_CATEGORIES_KEY, DEFAULT_CATEGORIES));
    return () => {};
  }

  const ref = collection(db, 'users', user.uid, 'categories');
  return onSnapshot(
    ref,
    (snap) => {
      if (snap.empty) {
        // Seed defaults once for new Firebase users
        DEFAULT_CATEGORIES.forEach((cat) => {
          void setDoc(doc(db!, 'users', user.uid, 'categories', cat.id), cat).catch((err: Error) =>
            onError?.(err),
          );
        });
        onData(DEFAULT_CATEGORIES);
        return;
      }
      const cats = snap.docs.map((d) => ({ ...(d.data() as Omit<Category, 'id'>), id: d.id }));
      onData(cats);
    },
    (err) => onError?.(err),
  );
}

export function subscribeSettings(
  user: AppUser,
  onData: (settings: UserSettings) => void,
  onError?: (err: Error) => void,
): () => void {
  if (user.isDemo || !db) {
    onData(readJson<UserSettings>(DEMO_SETTINGS_KEY, DEFAULT_SETTINGS));
    return () => {};
  }

  const ref = doc(db, 'users', user.uid, 'settings', 'preferences');
  return onSnapshot(
    ref,
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_SETTINGS);
        return;
      }
      onData({ ...DEFAULT_SETTINGS, ...(snap.data() as Partial<UserSettings>) });
    },
    (err) => onError?.(err),
  );
}

export async function addExpenseItem(
  user: AppUser,
  expense: Omit<Expense, 'id' | 'createdAt'>,
): Promise<Expense> {
  const payload = { ...expense, createdAt: Date.now() };
  if (user.isDemo || !db) {
    const newItem: Expense = { id: `exp-${Date.now()}`, ...payload };
    const current = readJson<Expense[]>(DEMO_EXPENSES_KEY, []);
    const updated = [newItem, ...current];
    writeJson(DEMO_EXPENSES_KEY, updated);
    return newItem;
  }
  const ref = collection(db, 'users', user.uid, 'expenses');
  const created = await addDoc(ref, payload);
  return { id: created.id, ...payload };
}

export async function deleteExpenseItem(user: AppUser, expenseId: string): Promise<void> {
  if (user.isDemo || !db) {
    const current = readJson<Expense[]>(DEMO_EXPENSES_KEY, []);
    writeJson(
      DEMO_EXPENSES_KEY,
      current.filter((e) => e.id !== expenseId),
    );
    return;
  }
  await deleteDoc(doc(db, 'users', user.uid, 'expenses', expenseId));
}

export async function updateExpenseItem(
  user: AppUser,
  expenseId: string,
  patch: Omit<Expense, 'id' | 'createdAt'>,
): Promise<void> {
  if (user.isDemo || !db) {
    const current = readJson<Expense[]>(DEMO_EXPENSES_KEY, []);
    writeJson(
      DEMO_EXPENSES_KEY,
      current.map((e) => (e.id === expenseId ? { ...e, ...patch } : e)),
    );
    return;
  }
  await updateDoc(doc(db, 'users', user.uid, 'expenses', expenseId), patch);
}

export async function addCategoryItem(
  user: AppUser,
  category: Omit<Category, 'id'>,
): Promise<Category> {
  const id = `cat-${Date.now()}`;
  const full: Category = { id, ...category };
  if (user.isDemo || !db) {
    const current = readJson<Category[]>(DEMO_CATEGORIES_KEY, DEFAULT_CATEGORIES);
    writeJson(DEMO_CATEGORIES_KEY, [...current, full]);
    return full;
  }
  await setDoc(doc(db, 'users', user.uid, 'categories', id), full);
  return full;
}

export async function deleteCategoryItem(user: AppUser, categoryId: string): Promise<void> {
  if (user.isDemo || !db) {
    const current = readJson<Category[]>(DEMO_CATEGORIES_KEY, DEFAULT_CATEGORIES);
    writeJson(
      DEMO_CATEGORIES_KEY,
      current.filter((c) => c.id !== categoryId),
    );
    return;
  }
  await deleteDoc(doc(db, 'users', user.uid, 'categories', categoryId));
}

export async function saveSettings(user: AppUser, settings: UserSettings): Promise<void> {
  if (user.isDemo || !db) {
    writeJson(DEMO_SETTINGS_KEY, settings);
    return;
  }
  await setDoc(doc(db, 'users', user.uid, 'settings', 'preferences'), settings, { merge: true });
}
