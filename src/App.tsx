import { useCallback, useEffect, useRef, useState } from 'react';
import {
  checkServerHealth,
  getMovieDetails,
  getPopular,
  getRecommended,
  getTopRated,
  getTrending,
  getUpcoming,
  searchMovies,
} from './api/movies';
import { CategoryTabs } from './components/CategoryTabs';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { LoadingSpinner } from './components/LoadingSpinner';
import { MovieDetail } from './components/MovieDetail';
import { MovieGrid } from './components/MovieGrid';
import { Pagination } from './components/Pagination';
import { RecommendedMovies } from './components/RecommendedMovies';
import { SearchSection } from './components/SearchSection';
import { ServerNotice } from './components/ServerNotice';
import { useDebounce } from './hooks/useDebounce';
import type { BrowseCategory, Movie, MovieDetails } from './types/movie';

const fetchByCategory: Record<BrowseCategory, (page: number) => ReturnType<typeof getTrending>> = {
  trending: getTrending,
  popular: getPopular,
  top_rated: getTopRated,
  upcoming: getUpcoming,
};

export default function App() {
  const [serverReady, setServerReady] = useState<boolean | null>(null);
  const [movieCount, setMovieCount] = useState(0);
  const [recommended, setRecommended] = useState<Movie[]>([]);
  const [recommendedLoading, setRecommendedLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<BrowseCategory>('trending');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedMovie, setSelectedMovie] = useState<MovieDetails | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [showDetail, setShowDetail] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const recommendedRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query.trim());

  const isSearching = debouncedQuery.length > 0;

  useEffect(() => {
    checkServerHealth()
      .then((health) => {
        setServerReady(true);
        setMovieCount(health.movies);
      })
      .catch(() => setServerReady(false));
  }, []);

  useEffect(() => {
    if (!serverReady) return;

    setRecommendedLoading(true);
    getRecommended()
      .then((data) => setRecommended(data.results))
      .catch(() => setRecommended([]))
      .finally(() => setRecommendedLoading(false));
  }, [serverReady]);

  const loadMovies = useCallback(async () => {
    if (!serverReady) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = isSearching
        ? await searchMovies(debouncedQuery, page)
        : await fetchByCategory[category](page);

      setMovies(data.results);
      setTotalPages(data.total_pages);
      setTotalResults(data.total_results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, category, page, isSearching, serverReady]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, category]);

  const handleMovieClick = async (movie: Movie) => {
    setShowDetail(true);
    setDetailLoading(true);
    setSelectedMovie(null);

    try {
      const details = await getMovieDetails(movie.id);
      setSelectedMovie(details);
    } catch {
      setSelectedMovie({
        ...movie,
        genres: movie.genres ?? [],
        runtime: movie.runtime ?? 0,
        tagline: movie.tagline ?? '',
        status: movie.status ?? '',
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCloseDetail = () => {
    setShowDetail(false);
    setSelectedMovie(null);
  };

  const handleReset = () => {
    setQuery('');
    setCategory('trending');
    setPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSearch = () => {
    searchRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollToRecommended = () => {
    recommendedRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const featured = recommended[0] ?? movies[0] ?? null;

  if (serverReady === null) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Header onLogoClick={handleReset} />
        <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <LoadingSpinner />
        </main>
      </div>
    );
  }

  if (!serverReady) {
    return (
      <div className="min-h-screen bg-[var(--color-bg)]">
        <Header onLogoClick={handleReset} />
        <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <ServerNotice error={error} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--color-bg)]">
      <Header
        onLogoClick={handleReset}
        onSearchClick={scrollToSearch}
        onRecommendedClick={scrollToRecommended}
      />

      <main className="mx-auto max-w-7xl space-y-12 px-4 pb-16 sm:px-6">
        {!isSearching && page === 1 && (
          <Hero featured={featured} onExplore={scrollToSearch} />
        )}

        <div ref={searchRef}>
          <SearchSection query={query} onChange={setQuery} movieCount={movieCount} />
        </div>

        {isSearching ? (
          <section className="space-y-6">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-white">
                Search Results
              </h2>
              {!loading && (
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  {totalResults.toLocaleString()} result{totalResults !== 1 ? 's' : ''} for &ldquo;{debouncedQuery}&rdquo;
                </p>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            {loading ? (
              <LoadingSpinner />
            ) : (
              <>
                <MovieGrid
                  movies={movies}
                  onMovieClick={handleMovieClick}
                  emptyMessage={`No movies found for "${debouncedQuery}". Try a different search.`}
                />
                <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
              </>
            )}
          </section>
        ) : (
          <>
            <div ref={recommendedRef}>
              <RecommendedMovies
                movies={recommended}
                loading={recommendedLoading}
                onMovieClick={handleMovieClick}
              />
            </div>

            <section className="space-y-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold capitalize text-white">
                    Browse {category.replace('_', ' ')}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-muted)]">
                    Explore movies by category
                  </p>
                </div>
                <CategoryTabs active={category} onChange={setCategory} />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              {loading ? (
                <LoadingSpinner />
              ) : (
                <>
                  <MovieGrid
                    movies={movies}
                    onMovieClick={handleMovieClick}
                    emptyMessage="No movies available in this category."
                  />
                  <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
                </>
              )}
            </section>
          </>
        )}
      </main>

      <footer className="border-t border-[var(--color-border)] py-8 text-center text-sm text-[var(--color-muted)]">
        CineFind Movie Searcher · localhost:5173
      </footer>

      {showDetail && (
        <MovieDetail movie={selectedMovie} loading={detailLoading} onClose={handleCloseDetail} />
      )}
    </div>
  );
}
