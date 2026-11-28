import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Check, Minus, Pencil, Plus, TrendingUp } from 'lucide-react';
import {
  formatMoney,
  type CategoryBreakdownItem,
  type PeriodBounds,
  type TrendPoint,
} from '../lib/analytics';
import type { CurrencyCode, Timeframe } from '../types';

interface AnalyticsSectionProps {
  timeframe: Timeframe;
  bounds: PeriodBounds;
  currency: CurrencyCode;
  periodTotal: number;
  transactionCount: number;
  monthTotal: number;
  monthlyBudget: number;
  onUpdateBudget: (budget: number) => Promise<void>;
  breakdown: CategoryBreakdownItem[];
  trendSeries: TrendPoint[];
  selectedCategoryId: string | null;
  onSelectCategory: (id: string | null) => void;
}

export function AnalyticsSection({
  timeframe,
  bounds,
  currency,
  periodTotal,
  transactionCount,
  monthTotal,
  monthlyBudget,
  onUpdateBudget,
  breakdown,
  trendSeries,
  selectedCategoryId,
  onSelectCategory,
}: AnalyticsSectionProps) {
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(monthlyBudget));

  const dailyAverage = periodTotal / Math.max(1, bounds.dayCount);
  const topCategory = breakdown[0];
  const budgetRatio = monthlyBudget > 0 ? Math.min(100, (monthTotal / monthlyBudget) * 100) : 0;
  const isOverBudget = monthlyBudget > 0 && monthTotal > monthlyBudget;
  const budgetRemaining = monthlyBudget - monthTotal;

  const trendTitle =
    timeframe === 'day'
      ? '7-Day Context (Selected Day in Pink)'
      : timeframe === 'week'
        ? 'Daily Spend (Mon – Sun)'
        : timeframe === 'month'
          ? 'Daily Spend This Month'
          : 'Monthly Spend This Year';

  const budgetStep = currency === 'INR' ? 500 : 50;

  const saveBudget = async () => {
    const val = parseFloat(budgetDraft);
    if (Number.isFinite(val) && val >= 0) {
      await onUpdateBudget(Math.round(val));
    }
    setEditingBudget(false);
  };

  const adjustBudget = async (delta: number) => {
    const next = Math.max(0, monthlyBudget + delta);
    await onUpdateBudget(next);
  };

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Spent */}
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Total Spent
          </p>
          <p className="font-sans-ui tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-2">
            {formatMoney(periodTotal, currency)}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {transactionCount} {transactionCount === 1 ? 'expense' : 'expenses'} in {bounds.label}
          </p>
        </div>

        {/* Daily Average */}
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Daily Average
          </p>
          <p className="font-sans-ui tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-[#7dd3fc] mt-2">
            {formatMoney(dailyAverage, currency)}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            Across {bounds.dayCount} {bounds.dayCount === 1 ? 'day' : 'days'}
          </p>
        </div>

        {/* Top Category */}
        <div className="card-surface p-5">
          <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
            Top Category
          </p>
          {topCategory ? (
            <>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xl">{topCategory.category.emoji}</span>
                <p className="font-sans-ui text-xl font-semibold tracking-tight text-white truncate">
                  {topCategory.category.name}
                </p>
              </div>
              <p className="text-xs mt-2">
                <span className="text-[#f472b6] font-semibold">
                  {topCategory.percentage.toFixed(1)}%
                </span>{' '}
                <span className="text-slate-500">
                  ({formatMoney(topCategory.total, currency)})
                </span>
              </p>
            </>
          ) : (
            <>
              <p className="font-sans-ui text-xl font-semibold text-slate-500 mt-2">—</p>
              <p className="text-xs text-slate-500 mt-2">No expenses yet</p>
            </>
          )}
        </div>

        {/* Monthly Budget */}
        <div className="card-surface p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              Monthly Budget
            </p>
            {editingBudget ? (
              <button
                type="button"
                onClick={() => void saveBudget()}
                className="p-1 rounded-md text-[#7dd3fc] hover:bg-white/[0.06] cursor-pointer"
                title="Save budget"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            ) : (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void adjustBudget(-budgetStep)}
                  disabled={monthlyBudget <= 0}
                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/[0.06] disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                  title={`Decrease by ${formatMoney(budgetStep, currency)}`}
                  aria-label="Decrease monthly budget"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void adjustBudget(budgetStep)}
                  className="p-1 rounded-md text-slate-400 hover:text-[#7dd3fc] hover:bg-white/[0.06] cursor-pointer"
                  title={`Increase by ${formatMoney(budgetStep, currency)}`}
                  aria-label="Increase monthly budget"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBudgetDraft(String(monthlyBudget));
                    setEditingBudget(true);
                  }}
                  className="p-1 rounded-md text-slate-400 hover:text-[#f472b6] hover:bg-white/[0.06] cursor-pointer"
                  title="Edit monthly budget"
                  aria-label="Edit monthly budget"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {editingBudget ? (
            <input
              type="number"
              inputMode="decimal"
              min="0"
              autoFocus
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') void saveBudget();
              }}
              className="mt-2 w-full rounded-lg bg-[#111214] border border-[#7dd3fc]/60 px-2.5 py-1 font-sans-ui tabular-nums text-lg font-semibold text-white focus:outline-none"
            />
          ) : (
            <p className="font-sans-ui tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-2">
              {formatMoney(monthlyBudget, currency)}
            </p>
          )}

          <div className="mt-2.5">
            <div className="h-1.5 w-full rounded-full bg-[#111214] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isOverBudget
                    ? 'bg-[#fb7185]'
                    : 'bg-gradient-to-r from-[#f472b6] to-[#7dd3fc]'
                }`}
                style={{ width: `${budgetRatio}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              {monthlyBudget <= 0 ? (
                <span>No budget set — use +, −, or pencil to set</span>
              ) : isOverBudget ? (
                <span className="text-[#fb7185]">
                  Over by {formatMoney(Math.abs(budgetRemaining), currency)}
                </span>
              ) : (
                <span>
                  {formatMoney(budgetRemaining, currency)} left this month
                </span>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Spending Trend Chart */}
        <div className="lg:col-span-7 card-surface p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-sans-ui text-base font-semibold tracking-tight text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#7dd3fc]" />
                <span>{trendTitle}</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{bounds.label}</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendSeries} margin={{ top: 8, right: 4, left: -16, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="rgba(255,255,255,0.06)"
                />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  interval={timeframe === 'month' ? 4 : 0}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                  width={56}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                  contentStyle={{
                    backgroundColor: '#111214',
                    border: '1px solid rgba(255,255,255,0.14)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#ffffff',
                  }}
                  labelStyle={{ color: '#94a3b8', fontWeight: 500, marginBottom: '2px' }}
                  itemStyle={{ color: '#ffffff', fontWeight: 600 }}
                  formatter={(value) => [
                    formatMoney(Number(value ?? 0), currency),
                    'Spent',
                  ]}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {trendSeries.map((entry, idx) => (
                    <Cell
                      key={`bar-${idx}`}
                      fill={
                        entry.isHighlighted
                          ? '#f472b6'
                          : idx % 2 === 0
                            ? '#7dd3fc'
                            : '#f472b6'
                      }
                      fillOpacity={entry.amount === 0 ? 0.2 : entry.isHighlighted ? 1 : 0.85}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Percentage Breakdown */}
        <div className="lg:col-span-5 card-surface p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-sans-ui text-base font-semibold tracking-tight text-white">
                Category Split
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                % of spend in selected {timeframe}
              </p>
            </div>
            {selectedCategoryId && (
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className="text-xs text-[#7dd3fc] hover:underline cursor-pointer"
              >
                Clear filter
              </button>
            )}
          </div>

          {breakdown.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-500 py-12">
              No spending recorded for this period.
            </div>
          ) : (
            <div className="flex flex-col gap-5 flex-1">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={breakdown}
                      dataKey="total"
                      nameKey="category.name"
                      innerRadius={48}
                      outerRadius={74}
                      paddingAngle={3}
                      stroke="none"
                    >
                      {breakdown.map((item) => (
                        <Cell
                          key={item.category.id}
                          fill={item.category.color}
                          opacity={
                            !selectedCategoryId || selectedCategoryId === item.category.id
                              ? 1
                              : 0.35
                          }
                          className="cursor-pointer outline-none"
                          onClick={() =>
                            onSelectCategory(
                              selectedCategoryId === item.category.id
                                ? null
                                : item.category.id,
                            )
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#111214',
                        border: '1px solid rgba(255,255,255,0.14)',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#ffffff',
                      }}
                      labelStyle={{ color: '#94a3b8', fontWeight: 500 }}
                      itemStyle={{ color: '#ffffff', fontWeight: 600 }}
                      formatter={(value, _name, props) => {
                        const pct = (props?.payload as CategoryBreakdownItem | undefined)
                          ?.percentage;
                        return [
                          `${formatMoney(Number(value ?? 0), currency)} (${(pct ?? 0).toFixed(1)}%)`,
                          (props?.payload as CategoryBreakdownItem | undefined)?.category.name ??
                            '',
                        ];
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Ranked Percentage List */}
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {breakdown.map((item) => {
                  const isActive = selectedCategoryId === item.category.id;
                  return (
                    <button
                      key={item.category.id}
                      type="button"
                      onClick={() =>
                        onSelectCategory(isActive ? null : item.category.id)
                      }
                      className={`w-full text-left rounded-xl p-2.5 border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white/[0.06] border-white/[0.2]'
                          : 'bg-[#111214]/70 border-white/[0.05] hover:border-white/[0.14]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span>{item.category.emoji}</span>
                          <span className="font-medium text-white truncate">
                            {item.category.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-slate-300 font-medium">
                            {formatMoney(item.total, currency)}
                          </span>
                          <span
                            className="font-semibold px-1.5 py-0.5 rounded-md text-[11px]"
                            style={{
                              color: item.category.color,
                              backgroundColor: `${item.category.color}1a`,
                            }}
                          >
                            {item.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <div className="h-1 w-full rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.max(2, item.percentage)}%`,
                            backgroundColor: item.category.color,
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
