import { Pencil, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { formatMoney, parseDateKey } from '../lib/analytics';
import type { Category, CurrencyCode, Expense } from '../types';

interface TransactionsListProps {
  expenses: Expense[];
  categories: Category[];
  currency: CurrencyCode;
  selectedCategoryId: string | null;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => Promise<void>;
}

export function TransactionsList({
  expenses,
  categories,
  currency,
  selectedCategoryId,
  onEdit,
  onDelete,
}: TransactionsListProps) {
  const [query, setQuery] = useState('');
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const visible = expenses.filter((exp) => {
    if (selectedCategoryId && exp.categoryId !== selectedCategoryId) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    const catName = catMap.get(exp.categoryId)?.name.toLowerCase() ?? '';
    return exp.note.toLowerCase().includes(q) || catName.includes(q);
  });

  return (
    <div className="card-surface p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="font-sans-ui text-base font-semibold tracking-tight text-white">
            Transactions
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {visible.length} {visible.length === 1 ? 'entry' : 'entries'} shown
          </p>
        </div>

        <div className="relative sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes or category..."
            className="w-full rounded-xl bg-[#111214] border border-white/[0.08] pl-8 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]/60"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500">
          No expenses match this filter. Add one above to see instant analytics.
        </div>
      ) : (
        <div className="divide-y divide-white/[0.06]">
          {visible.map((exp) => {
            const cat = catMap.get(exp.categoryId) ?? {
              id: 'other',
              name: 'Uncategorized',
              emoji: '✨',
              color: '#94a3b8',
            };
            const formattedDate = parseDateKey(exp.date).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            });

            return (
              <div
                key={exp.id}
                className="group flex items-center justify-between py-3.5 gap-2.5 sm:gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
                  <div
                    className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center text-base sm:text-lg shrink-0 border"
                    style={{
                      backgroundColor: `${cat.color}14`,
                      borderColor: `${cat.color}33`,
                    }}
                  >
                    {cat.emoji}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-white truncate">
                      {exp.note || cat.name}
                    </p>
                    <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
                      <span
                        className="truncate max-w-[110px] sm:max-w-none"
                        style={{ color: cat.color }}
                      >
                        {cat.name}
                      </span>
                      <span className="text-slate-600">•</span>
                      <span className="whitespace-nowrap">{formattedDate}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 sm:gap-2 shrink-0">
                  <span className="font-sans-ui tabular-nums text-sm sm:text-base font-semibold text-white whitespace-nowrap mr-0.5">
                    {formatMoney(exp.amount, currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEdit(exp)}
                    className="p-1.5 rounded-lg text-slate-400 sm:opacity-60 group-hover:opacity-100 hover:text-[#7dd3fc] hover:bg-[#7dd3fc]/10 transition-all cursor-pointer"
                    title="Edit expense"
                    aria-label="Edit expense"
                  >
                    <Pencil className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDelete(exp.id)}
                    className="p-1.5 rounded-lg text-slate-400 sm:opacity-60 group-hover:opacity-100 hover:text-[#fb7185] hover:bg-[#fb7185]/10 transition-all cursor-pointer"
                    title="Delete expense"
                    aria-label="Delete expense"
                  >
                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
