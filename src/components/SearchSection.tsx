import { SearchBar } from './SearchBar';

const QUICK_SEARCHES = ['Dark Knight', 'Inception', 'Godfather', 'Dune', 'Oppenheimer'];

interface SearchSectionProps {
  query: string;
  onChange: (value: string) => void;
  movieCount: number;
}

export function SearchSection({ query, onChange, movieCount }: SearchSectionProps) {
  return (
    <section
      id="search"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]/50 p-6 sm:p-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
          Movie Searcher
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold text-white sm:text-3xl">
          Search our movie catalog
        </h2>
        <p className="mt-2 text-sm text-[var(--color-muted)] sm:text-base">
          {movieCount.toLocaleString()} movies ready to explore — type a title to start
        </p>

        <div className="mt-6 flex justify-center">
          <SearchBar
            value={query}
            onChange={onChange}
            placeholder="Search by movie title..."
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs text-[var(--color-muted)]">Try:</span>
          {QUICK_SEARCHES.map((term) => (
            <button
              key={term}
              type="button"
              onClick={() => onChange(term)}
              className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs text-zinc-300 transition-colors hover:border-[var(--color-accent)] hover:text-white"
            >
              {term}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
