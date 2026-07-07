import 'dotenv/config';
import { db, getMovieCount } from './db.js';
import { staticMovies, type SeedMovie } from './data/static-movies.js';

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE = 'https://api.themoviedb.org/3';

const insertMovie = db.prepare(`
  INSERT OR IGNORE INTO movies (
    tmdb_id, title, overview, poster_path, backdrop_path, release_date,
    vote_average, vote_count, runtime, tagline, status, genres, popularity
  ) VALUES (
    @tmdb_id, @title, @overview, @poster_path, @backdrop_path, @release_date,
    @vote_average, @vote_count, @runtime, @tagline, @status, @genres, @popularity
  )
`);

const insertCast = db.prepare(`
  INSERT INTO cast_members (movie_id, tmdb_id, name, character, profile_path)
  VALUES (@movie_id, @tmdb_id, @name, @character, @profile_path)
`);

const getMovieByTmdbId = db.prepare('SELECT id FROM movies WHERE tmdb_id = ?');

function saveMovie(movie: SeedMovie): number {
  insertMovie.run({
    tmdb_id: movie.tmdb_id,
    title: movie.title,
    overview: movie.overview,
    poster_path: movie.poster_path,
    backdrop_path: movie.backdrop_path,
    release_date: movie.release_date,
    vote_average: movie.vote_average,
    vote_count: movie.vote_count,
    runtime: movie.runtime,
    tagline: movie.tagline,
    status: movie.status,
    genres: JSON.stringify(movie.genres),
    popularity: movie.popularity,
  });

  const row = getMovieByTmdbId.get(movie.tmdb_id) as { id: number } | undefined;
  const movieId = row?.id;
  if (!movieId) return 0;

  db.prepare('DELETE FROM cast_members WHERE movie_id = ?').run(movieId);

  for (const member of movie.cast) {
    insertCast.run({
      movie_id: movieId,
      tmdb_id: member.tmdb_id,
      name: member.name,
      character: member.character,
      profile_path: member.profile_path,
    });
  }

  return movieId;
}

async function fetchTmdbMovies(endpoint: string, pages = 2): Promise<SeedMovie[]> {
  if (!TMDB_API_KEY) return [];

  const movies: SeedMovie[] = [];

  for (let page = 1; page <= pages; page++) {
    const url = new URL(`${TMDB_BASE}${endpoint}`);
    url.searchParams.set('api_key', TMDB_API_KEY);
    url.searchParams.set('page', String(page));

    const response = await fetch(url.toString());
    if (!response.ok) continue;

    const data = await response.json() as {
      results: Array<{
        id: number;
        title: string;
        overview: string;
        poster_path: string | null;
        backdrop_path: string | null;
        release_date: string;
        vote_average: number;
        vote_count: number;
        popularity: number;
      }>;
    };

    for (const item of data.results) {
      const detailsUrl = new URL(`${TMDB_BASE}/movie/${item.id}`);
      detailsUrl.searchParams.set('api_key', TMDB_API_KEY);
      detailsUrl.searchParams.set('append_to_response', 'credits');

      const detailsRes = await fetch(detailsUrl.toString());
      if (!detailsRes.ok) {
        movies.push({
          tmdb_id: item.id,
          title: item.title,
          overview: item.overview,
          poster_path: item.poster_path,
          backdrop_path: item.backdrop_path,
          release_date: item.release_date,
          vote_average: item.vote_average,
          vote_count: item.vote_count,
          runtime: 0,
          tagline: '',
          status: 'Released',
          genres: [],
          popularity: item.popularity,
          cast: [],
        });
        continue;
      }

      const details = await detailsRes.json() as {
        id: number;
        title: string;
        overview: string;
        poster_path: string | null;
        backdrop_path: string | null;
        release_date: string;
        vote_average: number;
        vote_count: number;
        runtime: number;
        tagline: string;
        status: string;
        popularity: number;
        genres: { id: number; name: string }[];
        credits?: { cast: { id: number; name: string; character: string; profile_path: string | null }[] };
      };

      movies.push({
        tmdb_id: details.id,
        title: details.title,
        overview: details.overview,
        poster_path: details.poster_path,
        backdrop_path: details.backdrop_path,
        release_date: details.release_date,
        vote_average: details.vote_average,
        vote_count: details.vote_count,
        runtime: details.runtime ?? 0,
        tagline: details.tagline ?? '',
        status: details.status ?? 'Released',
        genres: details.genres ?? [],
        popularity: details.popularity,
        cast: (details.credits?.cast ?? []).slice(0, 8).map((c) => ({
          tmdb_id: c.id,
          name: c.name,
          character: c.character,
          profile_path: c.profile_path,
        })),
      });
    }
  }

  return movies;
}

export async function seedDatabase(force = false): Promise<number> {
  const existing = getMovieCount();
  if (existing > 0 && !force) {
    console.log(`Database already has ${existing} movies. Skipping seed.`);
    return existing;
  }

  if (force && existing > 0) {
    db.exec('DELETE FROM cast_members; DELETE FROM movies;');
    console.log('Cleared existing movies.');
  }

  let movies: SeedMovie[] = [];

  if (TMDB_API_KEY) {
    console.log('Fetching movies from TMDB...');
    const endpoints = ['/trending/movie/week', '/movie/popular', '/movie/top_rated', '/movie/upcoming'];
    const batches = await Promise.all(endpoints.map((ep) => fetchTmdbMovies(ep, 2)));
    const byTmdbId = new Map<number, SeedMovie>();
    for (const batch of batches) {
      for (const movie of batch) {
        byTmdbId.set(movie.tmdb_id, movie);
      }
    }
    movies = [...byTmdbId.values()];
    console.log(`Fetched ${movies.length} unique movies from TMDB.`);
  }

  if (movies.length === 0) {
    console.log('Using built-in movie catalog...');
    movies = staticMovies;
  }

  let added = 0;
  for (const movie of movies) {
    const id = saveMovie(movie);
    if (id) added++;
  }

  console.log(`Seeded ${added} movies.`);

  const { syncAllPosters } = await import('./posters.js');
  await syncAllPosters();

  return getMovieCount();
}

if (process.argv[1]?.includes('seed')) {
  const force = process.argv.includes('--force');
  seedDatabase(force)
    .then((count) => {
      console.log(`Total movies in database: ${count}`);
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
