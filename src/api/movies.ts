import type { MovieDetails, SearchResponse } from '../types/movie';

const API_BASE = '/api/movies';

async function fetchApi<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `Server request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export function getRecommended() {
  return fetchApi<{ results: import('../types/movie').Movie[] }>('/recommended');
}

export function searchMovies(query: string, page = 1) {
  const params = new URLSearchParams({ q: query, page: String(page) });
  return fetchApi<SearchResponse>(`/search?${params}`);
}

export function getTrending(page = 1) {
  return fetchApi<SearchResponse>(`/category/trending?page=${page}`);
}

export function getPopular(page = 1) {
  return fetchApi<SearchResponse>(`/category/popular?page=${page}`);
}

export function getTopRated(page = 1) {
  return fetchApi<SearchResponse>(`/category/top_rated?page=${page}`);
}

export function getUpcoming(page = 1) {
  return fetchApi<SearchResponse>(`/category/upcoming?page=${page}`);
}

export function getMovieDetails(id: number) {
  return fetchApi<MovieDetails>(`/${id}`);
}

export async function checkServerHealth(): Promise<{ ok: boolean; movies: number }> {
  const response = await fetch('/api/health');
  if (!response.ok) {
    throw new Error('Server unavailable');
  }
  return response.json() as Promise<{ ok: boolean; movies: number }>;
}

export async function addMovie(movie: {
  title: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  vote_average?: number;
  vote_count?: number;
  runtime?: number;
  tagline?: string;
  status?: string;
  genres?: { id: number; name: string }[];
  popularity?: number;
}) {
  const response = await fetch(`${API_BASE}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(movie),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? 'Failed to add movie');
  }
  return response.json();
}
