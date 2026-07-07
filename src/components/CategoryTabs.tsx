import type { BrowseCategory } from '../types/movie';

const categories: { id: BrowseCategory; label: string }[] = [
  { id: 'trending', label: 'Trending' },
  { id: 'popular', label: 'Popular' },
  { id: 'top_rated', label: 'Top Rated' },
  { id: 'upcoming', label: 'Upcoming' },
];

interface CategoryTabsProps {
  active: BrowseCategory;
  onChange: (category: BrowseCategory) => void;
}

export function CategoryTabs({ active, onChange }: CategoryTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {categories.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
            active === id
              ? 'bg-[var(--color-accent)] text-white shadow-lg shadow-red-900/30'
              : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)] hover:border-[var(--color-muted)] hover:text-white'
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
