import type { Movie } from '../types/movie';
import { backdropUrl } from '../api/images';

interface HeroProps {
  featured: Movie | null;
  onExplore: () => void;
}

export function Hero({ featured, onExplore }: HeroProps) {
  const backdrop = featured ? backdropUrl(featured.backdrop_path, 'original') : null;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-[var(--color-border)]">
      <div className="absolute inset-0">
        {backdrop ? (
          <img src={backdrop} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="h-full bg-gradient-to-br from-[var(--color-accent)]/20 via-[var(--color-surface)] to-[var(--color-bg)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-bg)] via-[var(--color-bg)]/85 to-[var(--color-bg)]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg)] via-transparent to-transparent" />
      </div>

      <div className="relative px-6 py-16 sm:px-10 sm:py-24">
        <p className="mb-3 text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
          Movie Search Engine
        </p>
        <h1 className="max-w-xl font-[family-name:var(--font-display)] text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
          Search movies. Get recommendations.
        </h1>
        <p className="mt-4 max-w-lg text-base text-[var(--color-muted)] sm:text-lg">
          Your personal movie searcher — find any title instantly or browse hand-picked recommendations.
        </p>
        {featured && (
          <p className="mt-6 text-sm text-zinc-400">
            Featured: <span className="font-medium text-white">{featured.title}</span>
            {featured.vote_average > 0 && (
              <span className="ml-2 text-[var(--color-gold)]">★ {featured.vote_average.toFixed(1)}</span>
            )}
          </p>
        )}
        <button
          type="button"
          onClick={onExplore}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-red-900/30 transition-all hover:bg-[var(--color-accent-hover)] hover:shadow-red-900/50"
        >
          Start searching
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
          </svg>
        </button>
      </div>
    </section>
  );
}
