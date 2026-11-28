export type Timeframe = 'day' | 'week' | 'month' | 'year';

export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  locale: string;
}

export const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB' },
};

export interface Category {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export interface Expense {
  id: string;
  amount: number;
  categoryId: string;
  note: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
}

export interface UserSettings {
  monthlyBudget: number;
  currency: CurrencyCode;
}

export interface AppUser {
  uid: string;
  email: string;
  displayName: string;
  isDemo: boolean;
}

export const ACCENT_SWATCHES = [
  '#f472b6', // Pink
  '#7dd3fc', // Light Blue
  '#fb7185', // Rose
  '#38bdf8', // Sky
  '#f9a8d4', // Soft Pink
  '#93c5fd', // Soft Blue
  '#c084fc', // Lavender
  '#67e8f9', // Cyan
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Coffee', emoji: '☕', color: '#f472b6' },
  { id: 'transport', name: 'Transport', emoji: '🚕', color: '#7dd3fc' },
  { id: 'groceries', name: 'Groceries', emoji: '🛒', color: '#f9a8d4' },
  { id: 'bills', name: 'Bills & Subs', emoji: '⚡', color: '#38bdf8' },
  { id: 'shopping', name: 'Shopping', emoji: '🛍️', color: '#fb7185' },
  { id: 'health', name: 'Health', emoji: '💊', color: '#93c5fd' },
  { id: 'entertainment', name: 'Leisure', emoji: '🎬', color: '#c084fc' },
];

export const DEFAULT_SETTINGS: UserSettings = {
  monthlyBudget: 0,
  currency: 'INR',
};
