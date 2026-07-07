import type { Movie } from '../types/movie';
import { posterUrl } from '../api/images';

interface RecommendedMoviesProps {
  movies: Movie[];
  loading: boolean;
  onMovieClick: (movie: Movie) => void;
}

export function RecommendedMovies({ movies, loading, onMovieClick }: RecommendedMoviesProps) {
  if (loading) {
    return (
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
              For you
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
              Recommended Movies
            </h2>
          </div>
        </div>
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 w-44 shrink-0 animate-pulse rounded-xl bg-[var(--color-surface)]" />
          ))}
        </div>
      </section>
    );
  }

  if (movies.length === 0) return null;

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-[var(--color-accent)]">
            For you
          </p>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
            Recommended Movies
          </h2>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Top-rated picks based on audience scores
          </p>
        </div>
      </div>

      <div className="scrollbar-thin flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory">
        {movies.map((movie, index) => {
          const poster = posterUrl(movie.poster_path, 'w500');
          const year = movie.release_date ? new Date(movie.release_date).getFullYear() : '—';
          const genre = movie.genres?.[0]?.name;

          return (
            <button
              key={movie.id}
              type="button"
              onClick={() => onMovieClick(movie)}
              className="group w-44 shrink-0 snap-start text-left animate-fade-in"
              style={{ animationDelay: `${index * 60}ms` }}
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[var(--color-surface)] ring-1 ring-[var(--color-border)] transition-all duration-300 group-hover:-translate-y-1 group-hover:ring-[var(--color-accent)]/50">
                {poster ? (
                  <img
                    src={poster}
                    alt={movie.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-3 text-center text-sm text-[var(--color-muted)]">
                    {movie.title}
                  </div>
                )}
                <div className="absolute left-2 top-2 rounded-md bg-[var(--color-accent)] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                  Pick
                </div>
                <div className="absolute right-2 top-2 rounded-md bg-black/70 px-2 py-0.5 text-xs font-semibold text-[var(--color-gold)]">
                  ★ {movie.vote_average.toFixed(1)}
                </div>
              </div>
              <h3 className="mt-3 line-clamp-1 font-semibold text-white group-hover:text-[var(--color-accent)]">
                {movie.title}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                {year}{genre ? ` · ${genre}` : ''}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
