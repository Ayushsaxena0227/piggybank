import { useState, type FormEvent } from 'react';
import { Trash2, X } from 'lucide-react';
import { ACCENT_SWATCHES, type Category } from '../types';

interface CategoryModalProps {
  categories: Category[];
  onClose: () => void;
  onAdd: (cat: Omit<Category, 'id'>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const EMOJI_PRESETS = ['☕', '🚕', '🛒', '⚡', '🛍️', '💊', '🎬', '✈️', '📚', '🏋️', '🐾', '🎁'];

export function CategoryModal({
  categories,
  onClose,
  onAdd,
  onDelete,
}: CategoryModalProps) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('✨');
  const [color, setColor] = useState(ACCENT_SWATCHES[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setError('');
    setSaving(true);
    try {
      await onAdd({
        name: name.trim(),
        emoji: emoji.trim() || '✨',
        color,
      });
      setName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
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
        className="w-full max-w-md card-surface p-4 sm:p-6 shadow-2xl max-h-[90dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4 shrink-0">
          <div>
            <h2 className="font-sans-ui text-lg font-semibold tracking-tight text-white">
              Custom Categories
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Personalize your spending buckets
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

        {/* Add New Category */}
        <form onSubmit={handleSubmit} className="space-y-3.5 mb-5 pb-5 border-b border-white/[0.08] shrink-0">
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={4}
              value={emoji}
              onChange={(e) => setEmoji(e.target.value)}
              className="w-12 sm:w-14 shrink-0 text-center rounded-xl bg-[#111214] border border-white/[0.08] py-2 text-lg focus:outline-none focus:border-[#f472b6]"
              title="Emoji"
            />
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Category name (e.g. Subscriptions)"
              className="min-w-0 flex-1 rounded-xl bg-[#111214] border border-white/[0.08] px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#7dd3fc]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {EMOJI_PRESETS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setEmoji(em)}
                className={`w-8 h-8 rounded-lg text-sm flex items-center justify-center border transition-colors cursor-pointer ${
                  emoji === em
                    ? 'bg-white/[0.1] border-[#7dd3fc]/70'
                    : 'bg-[#111214] border-white/[0.06] hover:border-white/[0.16]'
                }`}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  onClick={() => setColor(swatch)}
                  style={{ backgroundColor: swatch }}
                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer ${
                    color === swatch ? 'scale-125 ring-2 ring-white ring-offset-2 ring-offset-[#17181c]' : 'opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="w-full sm:w-auto rounded-xl bg-gradient-to-r from-[#f472b6] to-[#7dd3fc] text-[#111214] text-xs font-semibold px-4 py-2.5 sm:py-2 hover:opacity-90 disabled:opacity-40 cursor-pointer shrink-0"
            >
              {saving ? 'Adding...' : 'Add Category'}
            </button>
          </div>

          {error && (
            <p className="text-xs text-[#fda4af] bg-[#fb7185]/10 border border-[#fb7185]/30 rounded-lg px-3 py-2">
              {error}
            </p>
          )}
        </form>

        {/* Existing List */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between rounded-xl bg-[#111214] border border-white/[0.06] px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-base">{cat.emoji}</span>
                <span className="text-sm text-white font-medium">{cat.name}</span>
              </div>
              {categories.length > 1 && (
                <button
                  type="button"
                  onClick={() => void onDelete(cat.id)}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-[#fb7185] hover:bg-[#fb7185]/10 transition-colors cursor-pointer"
                  title="Delete category"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
