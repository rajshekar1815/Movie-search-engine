import type { Movie } from '../types/movie';
import { posterUrl } from '../api/images';

interface MovieCardProps {
  movie: Movie;
  onClick: (movie: Movie) => void;
  index?: number;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md bg-black/60 px-2 py-0.5 text-xs font-semibold text-[var(--color-gold)] backdrop-blur-sm">
      <svg className="h-3 w-3 fill-current" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
      {rating.toFixed(1)}
    </span>
  );
}

export function MovieCard({ movie, onClick, index = 0 }: MovieCardProps) {
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : '—';
  const poster = posterUrl(movie.poster_path, 'w500');

  return (
    <button
      type="button"
      onClick={() => onClick(movie)}
      className="group animate-fade-in w-full text-left"
      style={{ animationDelay: `${Math.min(index * 40, 400)}ms` }}
    >
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-[var(--color-surface)] shadow-lg transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/40">
        {poster ? (
          <img
            src={poster}
            alt={movie.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[var(--color-surface)] to-[var(--color-surface-hover)] p-4 text-center">
            <span className="font-[family-name:var(--font-display)] text-sm text-[var(--color-muted)]">
              {movie.title}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <div className="absolute bottom-0 left-0 right-0 translate-y-2 p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <p className="line-clamp-2 text-sm font-medium text-white">{movie.overview || 'No description available.'}</p>
        </div>
        <div className="absolute right-2 top-2">
          <StarRating rating={movie.vote_average} />
        </div>
      </div>
      <div className="mt-3 px-1">
        <h3 className="line-clamp-1 font-semibold text-white transition-colors group-hover:text-[var(--color-accent)]">
          {movie.title}
        </h3>
        <p className="mt-0.5 text-sm text-[var(--color-muted)]">{year}</p>
      </div>
    </button>
  );
}
