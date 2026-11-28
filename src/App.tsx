import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  LogOut,
  RotateCcw,
} from 'lucide-react';
import { AnalyticsSection } from './components/AnalyticsSection';
import { AuthScreen } from './components/AuthScreen';
import { CategoryModal } from './components/CategoryModal';
import { EditExpenseModal } from './components/EditExpenseModal';
import { QuickAddBar } from './components/QuickAddBar';
import { ToastStack, type ToastItem, type ToastTone } from './components/ToastStack';
import { TransactionsList } from './components/TransactionsList';
import {
  buildTrendSeries,
  computeCategoryBreakdown,
  exportExpensesToCSV,
  filterExpensesByPeriod,
  formatMoney,
  getPeriodBounds,
  shiftAnchorDate,
  toDateKey,
} from './lib/analytics';
import {
  addCategoryItem,
  addExpenseItem,
  deleteCategoryItem,
  deleteExpenseItem,
  saveSettings,
  signOutUser,
  subscribeAuth,
  subscribeCategories,
  subscribeExpenses,
  subscribeSettings,
  updateExpenseItem,
} from './lib/store';
import {
  CURRENCIES,
  DEFAULT_CATEGORIES,
  DEFAULT_SETTINGS,
  type AppUser,
  type Category,
  type CurrencyCode,
  type Expense,
  type Timeframe,
  type UserSettings,
} from './types';

const TIMEFRAMES: { id: Timeframe; label: string }[] = [
  { id: 'day', label: 'Day' },
  { id: 'week', label: 'Week' },
  { id: 'month', label: 'Month' },
  { id: 'year', label: 'Year' },
];

export default function App() {
  const [user, setUser] = useState<AppUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);

  const [timeframe, setTimeframe] = useState<Timeframe>('month');
  const [today] = useState<Date>(() => new Date());
  const [anchorDate, setAnchorDate] = useState<Date>(() => new Date());
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  useEffect(() => {
    const unsub = subscribeAuth((nextUser) => {
      setUser(nextUser);
      setSyncError(null);
      if (!nextUser) {
        setExpenses([]);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) return;
    const handleSyncErr = (err: Error) => {
      setSyncError(err.message);
    };
    const unsubExp = subscribeExpenses(user, setExpenses, handleSyncErr);
    const unsubCat = subscribeCategories(user, setCategories, handleSyncErr);
    const unsubSet = subscribeSettings(user, setSettings, handleSyncErr);
    return () => {
      unsubExp();
      unsubCat();
      unsubSet();
    };
  }, [user]);

  const bounds = useMemo(
    () => getPeriodBounds(timeframe, anchorDate),
    [timeframe, anchorDate],
  );

  const periodExpenses = useMemo(
    () => filterExpensesByPeriod(expenses, timeframe, anchorDate),
    [expenses, timeframe, anchorDate],
  );

  const currentMonthExpenses = useMemo(
    () => filterExpensesByPeriod(expenses, 'month', today),
    [expenses, today],
  );

  const periodTotal = useMemo(
    () => periodExpenses.reduce((sum, e) => sum + e.amount, 0),
    [periodExpenses],
  );

  const monthTotal = useMemo(
    () => currentMonthExpenses.reduce((sum, e) => sum + e.amount, 0),
    [currentMonthExpenses],
  );

  const breakdown = useMemo(
    () => computeCategoryBreakdown(periodExpenses, categories),
    [periodExpenses, categories],
  );

  const trendSeries = useMemo(
    () => buildTrendSeries(expenses, timeframe, anchorDate),
    [expenses, timeframe, anchorDate],
  );

  const isOnToday = toDateKey(anchorDate) === toDateKey(today);

  const handleAddExpense = async (payload: {
    amount: number;
    categoryId: string;
    note: string;
    date: string;
  }) => {
    if (!user) return;
    setSyncError(null);
    try {
      const created = await addExpenseItem(user, payload);
      if (user.isDemo) {
        setExpenses((prev) =>
          [created, ...prev].sort(
            (a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt,
          ),
        );
      }
      pushToast(`Added ${formatMoney(payload.amount, settings.currency)} expense`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add expense.';
      setSyncError(msg);
      pushToast('Could not add expense', 'error');
      throw err;
    }
  };

  const handleUpdateExpense = async (
    expenseId: string,
    patch: { amount: number; categoryId: string; note: string; date: string },
  ) => {
    if (!user) return;
    setSyncError(null);
    try {
      await updateExpenseItem(user, expenseId, patch);
      if (user.isDemo) {
        setExpenses((prev) =>
          prev
            .map((e) => (e.id === expenseId ? { ...e, ...patch } : e))
            .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt),
        );
      }
      pushToast('Expense updated');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update expense.';
      setSyncError(msg);
      pushToast('Could not update expense', 'error');
      throw err;
    }
  };

  const handleDeleteExpense = async (expenseId: string) => {
    if (!user) return;
    setSyncError(null);
    try {
      await deleteExpenseItem(user, expenseId);
      if (user.isDemo) {
        setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
      }
      pushToast('Expense deleted', 'info');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to delete expense.');
      pushToast('Could not delete expense', 'error');
    }
  };

  const handleAddCategory = async (cat: Omit<Category, 'id'>) => {
    if (!user) return;
    setSyncError(null);
    try {
      const created = await addCategoryItem(user, cat);
      if (user.isDemo) {
        setCategories((prev) => [...prev, created]);
      }
      pushToast(`Category "${cat.name}" added`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to add category.';
      setSyncError(msg);
      pushToast('Could not add category', 'error');
      throw err;
    }
  };

  const handleDeleteCategory = async (categoryId: string) => {
    if (!user) return;
    setSyncError(null);
    try {
      await deleteCategoryItem(user, categoryId);
      if (user.isDemo) {
        setCategories((prev) => prev.filter((c) => c.id !== categoryId));
      }
      if (selectedCategoryId === categoryId) {
        setSelectedCategoryId(null);
      }
      pushToast('Category removed', 'info');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to delete category.');
      pushToast('Could not delete category', 'error');
    }
  };

  const handleUpdateBudget = async (monthlyBudget: number) => {
    if (!user) return;
    setSyncError(null);
    try {
      const next = { ...settings, monthlyBudget };
      await saveSettings(user, next);
      if (user.isDemo) setSettings(next);
      pushToast(`Monthly budget set to ${formatMoney(monthlyBudget, settings.currency)}`);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to save budget.');
      pushToast('Could not update budget', 'error');
    }
  };

  const handleCurrencyChange = async (currency: CurrencyCode) => {
    if (!user) return;
    setSyncError(null);
    try {
      const next = { ...settings, currency };
      await saveSettings(user, next);
      if (user.isDemo) setSettings(next);
      pushToast(`Currency switched to ${currency}`, 'info');
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Failed to save currency.');
      pushToast('Could not update currency', 'error');
    }
  };

  const handleLogout = async () => {
    if (!user) return;
    await signOutUser(user);
    if (user.isDemo) {
      setUser(null);
    }
    pushToast('Logged out', 'info');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#111214] flex items-center justify-center">
        <div className="h-6 w-6 rounded-full border-2 border-[#f472b6] border-t-[#7dd3fc] animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen
          onDemoLogin={setUser}
          onAuthNotice={(msg) => pushToast(msg)}
        />
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#111214] ambient-glow text-white overflow-x-hidden">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#111214]/85 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex items-baseline gap-2">
              <span className="font-sans-ui text-xl sm:text-2xl font-semibold tracking-tight text-white flex items-center gap-1.5">
                <span className="text-lg">🐷</span>
                <span>
                  piggybank<sup className="text-xs font-sans-ui text-[#f472b6] ml-0.5">™</sup>
                </span>
              </span>
              <span className="hidden md:inline-block text-[11px] text-slate-400">
                made by <span className="text-[#7dd3fc] font-medium">bubu dev</span>
              </span>
            </div>
            {user.isDemo && (
              <span className="rounded-full bg-[#7dd3fc]/15 border border-[#7dd3fc]/30 px-2.5 py-0.5 text-[11px] font-medium text-[#7dd3fc]">
                Demo Mode
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            {/* Currency selector */}
            <select
              value={settings.currency}
              onChange={(e) => void handleCurrencyChange(e.target.value as CurrencyCode)}
              className="rounded-xl bg-[#17181c] border border-white/[0.08] px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:outline-none focus:border-[#7dd3fc]/60 cursor-pointer"
              aria-label="Currency"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code}>
                  {c.symbol} {c.code}
                </option>
              ))}
            </select>

            {/* Export CSV */}
            <button
              type="button"
              onClick={() => {
                exportExpensesToCSV(
                  periodExpenses,
                  categories,
                  settings.currency,
                  bounds.label,
                );
                pushToast(`Exported ${periodExpenses.length} expenses to CSV`, 'info');
              }}
              disabled={periodExpenses.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#17181c] hover:bg-white/[0.07] border border-white/[0.08] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              title="Export filtered expenses to CSV"
            >
              <Download className="w-3.5 h-3.5 text-[#7dd3fc]" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>

            {/* User & Logout */}
            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-white/[0.08]">
              <span className="text-xs text-slate-400">{user.displayName}</span>
            </div>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#17181c] hover:bg-[#fb7185]/10 border border-white/[0.08] hover:border-[#fb7185]/40 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-[#fda4af] transition-colors cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {syncError && (
          <div className="flex items-center justify-between gap-3 rounded-xl bg-[#fb7185]/10 border border-[#fb7185]/30 px-4 py-3 text-xs text-[#fda4af]">
            <span>
              Firebase sync error: {syncError} — check your Firestore Rules in Firebase Console.
            </span>
            <button
              type="button"
              onClick={() => setSyncError(null)}
              className="text-white/70 hover:text-white shrink-0 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}
        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Timeframe Pills */}
          <div className="inline-flex p-1 rounded-2xl bg-[#17181c] border border-white/[0.08] self-start">
            {TIMEFRAMES.map((tf) => {
              const active = timeframe === tf.id;
              return (
                <button
                  key={tf.id}
                  type="button"
                  onClick={() => {
                    setTimeframe(tf.id);
                    setSelectedCategoryId(null);
                  }}
                  className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tf.label}
                </button>
              );
            })}
          </div>

          {/* Period Navigator */}
          <div className="flex flex-wrap items-center gap-2">
            {!isOnToday && (
              <button
                type="button"
                onClick={() => setAnchorDate(new Date())}
                className="inline-flex items-center gap-1 rounded-xl bg-[#17181c] hover:bg-white/[0.07] border border-white/[0.08] px-2.5 py-1.5 text-xs text-[#7dd3fc] cursor-pointer"
                title="Jump back to current period"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Today</span>
              </button>
            )}
            <div className="inline-flex items-center rounded-xl bg-[#17181c] border border-white/[0.08] p-1 max-w-full">
              <button
                type="button"
                onClick={() => setAnchorDate((d) => shiftAnchorDate(timeframe, d, -1))}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer shrink-0"
                aria-label="Previous period"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2 sm:px-3 text-xs sm:text-sm font-medium text-white min-w-[110px] sm:min-w-[140px] text-center truncate">
                {bounds.label}
              </span>
              <button
                type="button"
                onClick={() => setAnchorDate((d) => shiftAnchorDate(timeframe, d, 1))}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer shrink-0"
                aria-label="Next period"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick Add Expense */}
        <QuickAddBar
          categories={categories}
          currency={settings.currency}
          onAddExpense={handleAddExpense}
          onOpenCategories={() => setShowCategoryModal(true)}
        />

        {/* KPIs + Charts */}
        <AnalyticsSection
          timeframe={timeframe}
          bounds={bounds}
          currency={settings.currency}
          periodTotal={periodTotal}
          transactionCount={periodExpenses.length}
          monthTotal={monthTotal}
          monthlyBudget={settings.monthlyBudget}
          onUpdateBudget={handleUpdateBudget}
          breakdown={breakdown}
          trendSeries={trendSeries}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={setSelectedCategoryId}
        />

        {/* Transactions */}
        <TransactionsList
          expenses={periodExpenses}
          categories={categories}
          currency={settings.currency}
          selectedCategoryId={selectedCategoryId}
          onEdit={setEditingExpense}
          onDelete={handleDeleteExpense}
        />

        <footer className="pt-4 pb-6 text-center text-xs text-slate-500">
          piggybank™ · made with <span className="text-[#f472b6]">♡</span> by{' '}
          <span className="text-[#7dd3fc] font-medium">bubu dev</span>
        </footer>
      </main>

      {showCategoryModal && (
        <CategoryModal
          categories={categories}
          onClose={() => setShowCategoryModal(false)}
          onAdd={handleAddCategory}
          onDelete={handleDeleteCategory}
        />
      )}

      {editingExpense && (
        <EditExpenseModal
          expense={editingExpense}
          categories={categories}
          currency={settings.currency}
          onClose={() => setEditingExpense(null)}
          onSave={handleUpdateExpense}
        />
      )}

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
