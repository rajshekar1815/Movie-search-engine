const API_KEY = import.meta.env.VITE_TMDB_API_KEY as string | undefined;
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const posterUrl = (path: string | null, size: 'w342' | 'w500' | 'original' = 'w500') =>
  path ? `${IMAGE_BASE}/${size}${path}` : null;

export const backdropUrl = (path: string | null, size: 'w780' | 'w1280' | 'original' = 'w1280') =>
  path ? `${IMAGE_BASE}/${size}${path}` : null;

export const profileUrl = (path: string | null) =>
  path ? `${IMAGE_BASE}/w185${path}` : null;

async function fetchTmdb<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  if (!API_KEY) {
    throw new Error('Missing VITE_TMDB_API_KEY. Add it to your .env file.');
  }

  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  Object.entries(params).forEach(([key, value]) => url.searchParams.set(key, value));

  const response = await fetch(url.toString());
  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export function searchMovies(query: string, page = 1) {
  return fetchTmdb<import('../types/movie').SearchResponse>('/search/movie', {
    query,
    page: String(page),
    include_adult: 'false',
  });
}

export function getTrending(page = 1) {
  return fetchTmdb<import('../types/movie').SearchResponse>('/trending/movie/week', {
    page: String(page),
  });
}

export function getPopular(page = 1) {
  return fetchTmdb<import('../types/movie').SearchResponse>('/movie/popular', {
    page: String(page),
  });
}

export function getTopRated(page = 1) {
  return fetchTmdb<import('../types/movie').SearchResponse>('/movie/top_rated', {
    page: String(page),
  });
}

export function getUpcoming(page = 1) {
  return fetchTmdb<import('../types/movie').SearchResponse>('/movie/upcoming', {
    page: String(page),
  });
}

export function getMovieDetails(id: number) {
  return fetchTmdb<import('../types/movie').MovieDetails>(`/movie/${id}`, {
    append_to_response: 'credits',
  });
}

export function hasApiKey(): boolean {
  return Boolean(API_KEY);
}
