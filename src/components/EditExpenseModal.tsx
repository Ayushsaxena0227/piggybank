import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { CURRENCIES, type Category, type CurrencyCode, type Expense } from '../types';

interface EditExpenseModalProps {
  expense: Expense;
  categories: Category[];
  currency: CurrencyCode;
  onClose: () => void;
  onSave: (
    expenseId: string,
    patch: { amount: number; categoryId: string; note: string; date: string },
  ) => Promise<void>;
}

export function EditExpenseModal({
  expense,
  categories,
  currency,
  onClose,
  onSave,
}: EditExpenseModalProps) {
  const [amount, setAmount] = useState(String(expense.amount));
  const [categoryId, setCategoryId] = useState(expense.categoryId);
  const [note, setNote] = useState(expense.note);
  const [date, setDate] = useState(expense.date);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const activeCategoryId = categories.some((c) => c.id === categoryId)
    ? categoryId
    : categories[0]?.id ?? expense.categoryId;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!Number.isFinite(parsed) || parsed <= 0 || !activeCategoryId) return;
    setError('');
    setSaving(true);
    try {
      await onSave(expense.id, {
        amount: Math.round(parsed * 100) / 100,
        categoryId: activeCategoryId,
        note: note.trim(),
        date,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update expense.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md card-surface p-4 sm:p-6 shadow-2xl max-h-[90dvh] flex flex-col overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-sans-ui text-lg font-semibold tracking-tight text-white">
              Edit Expense
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Update amount, category, note, or date
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.06] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Amount
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 font-sans-ui text-base font-semibold text-[#f472b6]">
                {CURRENCIES[currency].symbol}
              </span>
              <input
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl bg-[#111214] border border-white/[0.08] pl-8 pr-3 py-2.5 font-sans-ui tabular-nums text-base font-semibold text-white focus:outline-none focus:border-[#f472b6]/70"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Note
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="What was this for? (optional)"
              className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#7dd3fc]/70 [color-scheme:dark]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const isSelected = cat.id === activeCategoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    style={
                      isSelected
                        ? {
                            borderColor: cat.color,
                            backgroundColor: `${cat.color}18`,
                          }
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? 'text-white'
                        : 'bg-[#111214] border-white/[0.07] text-slate-400 hover:text-slate-200 hover:border-white/[0.15]'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#fda4af] bg-[#fb7185]/10 border border-[#fb7185]/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-xs font-medium text-slate-300 px-4 py-2.5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !amount}
              className="rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] text-xs font-semibold px-4 py-2.5 hover:opacity-90 disabled:opacity-40 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
