import { useEffect } from 'react';
import type { MovieDetails } from '../types/movie';
import { backdropUrl, posterUrl, profileUrl } from '../api/images';

interface MovieDetailProps {
  movie: MovieDetails | null;
  loading: boolean;
  onClose: () => void;
}

export function MovieDetail({ movie, loading, onClose }: MovieDetailProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  if (!movie && !loading) return null;

  const backdrop = movie ? backdropUrl(movie.backdrop_path) : null;
  const poster = movie ? posterUrl(movie.poster_path, 'w500') : null;
  const year = movie?.release_date ? new Date(movie.release_date).getFullYear() : null;
  const cast = movie?.credits?.cast.slice(0, 8) ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close"
      />

      <div className="animate-scale-in relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl bg-[var(--color-surface)] shadow-2xl sm:rounded-2xl">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-black/70"
          aria-label="Close"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {loading ? (
          <div className="flex h-96 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-accent)]" />
          </div>
        ) : movie ? (
          <>
            <div className="relative h-48 shrink-0 sm:h-64">
              {backdrop ? (
                <img src={backdrop} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="h-full bg-gradient-to-br from-[var(--color-accent)]/30 to-[var(--color-surface)]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-surface)] via-[var(--color-surface)]/60 to-transparent" />
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-6 sm:px-8">
              <div className="-mt-16 flex flex-col gap-5 sm:-mt-20 sm:flex-row">
                <div className="mx-auto shrink-0 sm:mx-0">
                  {poster ? (
                    <img
                      src={poster}
                      alt={movie.title}
                      className="h-48 w-32 rounded-xl object-cover shadow-2xl ring-2 ring-[var(--color-border)] sm:h-60 sm:w-40"
                    />
                  ) : (
                    <div className="flex h-48 w-32 items-center justify-center rounded-xl bg-[var(--color-surface-hover)] sm:h-60 sm:w-40">
                      <span className="text-xs text-[var(--color-muted)]">No poster</span>
                    </div>
                  )}
                </div>

                <div className="flex-1 pt-2 sm:pt-8">
                  <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white sm:text-3xl">
                    {movie.title}
                  </h2>
                  {movie.tagline && (
                    <p className="mt-1 text-sm italic text-[var(--color-muted)]">{movie.tagline}</p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                    {year && <span className="text-[var(--color-muted)]">{year}</span>}
                    {movie.runtime > 0 && (
                      <>
                        <span className="text-[var(--color-border)]">•</span>
                        <span className="text-[var(--color-muted)]">{movie.runtime} min</span>
                      </>
                    )}
                    <span className="text-[var(--color-border)]">•</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-gold)]">
                      <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                      {movie.vote_average.toFixed(1)}
                      <span className="font-normal text-[var(--color-muted)]">
                        ({movie.vote_count.toLocaleString()} votes)
                      </span>
                    </span>
                  </div>

                  {movie.genres.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {movie.genres.map((genre) => (
                        <span
                          key={genre.id}
                          className="rounded-full border border-[var(--color-border)] px-3 py-1 text-xs text-[var(--color-muted)]"
                        >
                          {genre.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6">
                <h3 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                  Overview
                </h3>
                <p className="leading-relaxed text-zinc-300">
                  {movie.overview || 'No overview available for this title.'}
                </p>
              </div>

              {cast.length > 0 && (
                <div className="mt-8">
                  <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[var(--color-muted)]">
                    Cast
                  </h3>
                  <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
                    {cast.map((member) => {
                      const photo = profileUrl(member.profile_path);
                      return (
                        <div key={member.id} className="text-center">
                          {photo ? (
                            <img
                              src={photo}
                              alt={member.name}
                              className="mx-auto h-14 w-14 rounded-full object-cover ring-2 ring-[var(--color-border)]"
                            />
                          ) : (
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--color-surface-hover)] text-xs text-[var(--color-muted)]">
                              ?
                            </div>
                          )}
                          <p className="mt-2 line-clamp-1 text-xs font-medium text-white">{member.name}</p>
                          <p className="line-clamp-1 text-[10px] text-[var(--color-muted)]">{member.character}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
