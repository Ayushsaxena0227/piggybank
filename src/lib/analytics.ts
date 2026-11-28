import {
  CURRENCIES,
  type Category,
  type CurrencyCode,
  type Expense,
  type Timeframe,
} from '../types';

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatMoney(amount: number, currencyCode: CurrencyCode): string {
  const cfg = CURRENCIES[currencyCode];
  return new Intl.NumberFormat(cfg.locale, {
    style: 'currency',
    currency: cfg.code,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export interface PeriodBounds {
  startKey: string;
  endKey: string;
  label: string;
  dayCount: number;
}

export function getPeriodBounds(timeframe: Timeframe, anchor: Date): PeriodBounds {
  const y = anchor.getFullYear();
  const m = anchor.getMonth();
  const d = anchor.getDate();

  if (timeframe === 'day') {
    const key = toDateKey(anchor);
    const todayKey = toDateKey(new Date());
    const formatted = anchor.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    return {
      startKey: key,
      endKey: key,
      label: key === todayKey ? `Today · ${formatted}` : formatted,
      dayCount: 1,
    };
  }

  if (timeframe === 'week') {
    // Monday-based week
    const dayOfWeek = anchor.getDay(); // 0=Sun..6=Sat
    const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const start = new Date(y, m, d + diffToMon);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6);
    const fmt = (dt: Date) =>
      dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return {
      startKey: toDateKey(start),
      endKey: toDateKey(end),
      label: `${fmt(start)} – ${fmt(end)}, ${end.getFullYear()}`,
      dayCount: 7,
    };
  }

  if (timeframe === 'month') {
    const start = new Date(y, m, 1);
    const end = new Date(y, m + 1, 0);
    return {
      startKey: toDateKey(start),
      endKey: toDateKey(end),
      label: anchor.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      dayCount: end.getDate(),
    };
  }

  // year
  const start = new Date(y, 0, 1);
  const end = new Date(y, 11, 31);
  return {
    startKey: toDateKey(start),
    endKey: toDateKey(end),
    label: String(y),
    dayCount: 365,
  };
}

export function shiftAnchorDate(timeframe: Timeframe, anchor: Date, delta: number): Date {
  const y = anchor.getFullYear();
  const m = anchor.getMonth();
  const d = anchor.getDate();
  if (timeframe === 'day') return new Date(y, m, d + delta);
  if (timeframe === 'week') return new Date(y, m, d + delta * 7);
  if (timeframe === 'month') return new Date(y, m + delta, 1);
  return new Date(y + delta, m, 1);
}

export function filterExpensesByPeriod(
  expenses: Expense[],
  timeframe: Timeframe,
  anchor: Date,
): Expense[] {
  const { startKey, endKey } = getPeriodBounds(timeframe, anchor);
  return expenses.filter((e) => e.date >= startKey && e.date <= endKey);
}

export interface CategoryBreakdownItem {
  category: Category;
  total: number;
  count: number;
  percentage: number;
}

export function computeCategoryBreakdown(
  expenses: Expense[],
  categories: Category[],
): CategoryBreakdownItem[] {
  const map = new Map<string, { total: number; count: number }>();
  let grandTotal = 0;

  for (const exp of expenses) {
    grandTotal += exp.amount;
    const prev = map.get(exp.categoryId) ?? { total: 0, count: 0 };
    map.set(exp.categoryId, { total: prev.total + exp.amount, count: prev.count + 1 });
  }

  const catLookup = new Map(categories.map((c) => [c.id, c]));
  const fallbackCategory: Category = {
    id: 'other',
    name: 'Uncategorized',
    emoji: '✨',
    color: '#94a3b8',
  };

  const result: CategoryBreakdownItem[] = [];
  for (const [catId, stats] of map.entries()) {
    const category = catLookup.get(catId) ?? fallbackCategory;
    result.push({
      category,
      total: stats.total,
      count: stats.count,
      percentage: grandTotal > 0 ? (stats.total / grandTotal) * 100 : 0,
    });
  }

  return result.sort((a, b) => b.total - a.total);
}

export interface TrendPoint {
  label: string;
  amount: number;
  isHighlighted?: boolean;
}

export function buildTrendSeries(
  allExpenses: Expense[],
  timeframe: Timeframe,
  anchor: Date,
): TrendPoint[] {
  const dailyMap = new Map<string, number>();
  for (const e of allExpenses) {
    dailyMap.set(e.date, (dailyMap.get(e.date) ?? 0) + e.amount);
  }

  if (timeframe === 'day') {
    // 7-day rolling window ending on anchor day, highlighting the selected day
    const anchorKey = toDateKey(anchor);
    const points: TrendPoint[] = [];
    for (let i = -6; i <= 0; i++) {
      const dt = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() + i);
      const key = toDateKey(dt);
      points.push({
        label: dt.toLocaleDateString('en-US', { weekday: 'short' }),
        amount: dailyMap.get(key) ?? 0,
        isHighlighted: key === anchorKey,
      });
    }
    return points;
  }

  if (timeframe === 'week') {
    const { startKey } = getPeriodBounds('week', anchor);
    const start = parseDateKey(startKey);
    const points: TrendPoint[] = [];
    for (let i = 0; i < 7; i++) {
      const dt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const key = toDateKey(dt);
      points.push({
        label: dt.toLocaleDateString('en-US', { weekday: 'short' }),
        amount: dailyMap.get(key) ?? 0,
      });
    }
    return points;
  }

  if (timeframe === 'month') {
    const y = anchor.getFullYear();
    const m = anchor.getMonth();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const points: TrendPoint[] = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const key = toDateKey(new Date(y, m, day));
      points.push({
        label: String(day),
        amount: dailyMap.get(key) ?? 0,
      });
    }
    return points;
  }

  // year -> 12 months
  const y = anchor.getFullYear();
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyTotals = new Array<number>(12).fill(0);
  for (const e of allExpenses) {
    if (e.date.startsWith(`${y}-`)) {
      const monthIdx = Number(e.date.slice(5, 7)) - 1;
      if (monthIdx >= 0 && monthIdx < 12) {
        monthlyTotals[monthIdx] += e.amount;
      }
    }
  }
  return monthNames.map((label, idx) => ({
    label,
    amount: monthlyTotals[idx],
  }));
}

export function exportExpensesToCSV(
  expenses: Expense[],
  categories: Category[],
  currencyCode: CurrencyCode,
  periodLabel: string,
): void {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const rows = [
    ['Date', 'Category', 'Amount', 'Currency', 'Note'],
    ...expenses.map((e) => [
      e.date,
      catMap.get(e.categoryId) ?? 'Uncategorized',
      String(e.amount),
      currencyCode,
      `"${(e.note || '').replace(/"/g, '""')}"`,
    ]),
  ];
  const csvContent = rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const slug = periodLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  link.href = url;
  link.download = `piggybank-expenses-${slug}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
