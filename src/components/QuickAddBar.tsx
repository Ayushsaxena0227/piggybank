import { useState, type FormEvent } from 'react';
import { Plus, SlidersHorizontal } from 'lucide-react';
import { CURRENCIES, type Category, type CurrencyCode } from '../types';
import { toDateKey } from '../lib/analytics';

interface QuickAddBarProps {
  categories: Category[];
  currency: CurrencyCode;
  onAddExpense: (payload: {
    amount: number;
    categoryId: string;
    note: string;
    date: string;
  }) => Promise<void>;
  onOpenCategories: () => void;
}

export function QuickAddBar({
  categories,
  currency,
  onAddExpense,
  onOpenCategories,
}: QuickAddBarProps) {
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState<string>(categories[0]?.id ?? 'food');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(() => toDateKey(new Date()));
  const [submitting, setSubmitting] = useState(false);

  const activeCategoryId = categories.some((c) => c.id === categoryId)
    ? categoryId
    : categories[0]?.id ?? '';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!Number.isFinite(parsed) || parsed <= 0 || !activeCategoryId) return;
    setSubmitting(true);
    try {
      await onAddExpense({
        amount: Math.round(parsed * 100) / 100,
        categoryId: activeCategoryId,
        note: note.trim(),
        date,
      });
      setAmount('');
      setNote('');
    } catch {
      // Error surfaced via App sync banner
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="card-surface p-5">
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        {/* Amount input */}
        <div className="relative flex items-center lg:w-44 shrink-0">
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
            placeholder="0.00"
            className="w-full rounded-xl bg-[#111214] border border-white/[0.08] pl-8 pr-3 py-2.5 font-sans-ui tabular-nums text-base font-semibold text-white placeholder-slate-600 focus:outline-none focus:border-[#f472b6]/70"
          />
        </div>

        {/* Note input */}
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="What was this for? (optional)"
          className="w-full min-w-0 flex-1 rounded-xl bg-[#111214] border border-white/[0.08] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/70"
        />

        {/* Date input */}
        <input
          type="date"
          required
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full lg:w-40 rounded-xl bg-[#111214] border border-white/[0.08] px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-[#7dd3fc]/70 [color-scheme:dark]"
        />

        {/* Submit */}
        <button
          type="submit"
          disabled={submitting || !amount}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] font-semibold text-sm px-5 py-2.5 transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Add</span>
        </button>
      </div>

      {/* Category Pills */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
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

        <button
          type="button"
          onClick={onOpenCategories}
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border border-dashed border-white/[0.16] text-slate-400 hover:text-[#7dd3fc] hover:border-[#7dd3fc]/50 transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-3 h-3" />
          <span>Manage</span>
        </button>
      </div>
    </form>
  );
}
