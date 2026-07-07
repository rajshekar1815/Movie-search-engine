import { Router } from 'express';
import { db, type DbCastMember, type DbMovie } from '../db.js';
import { seedDatabase } from '../seed.js';

export const moviesRouter = Router();

const PAGE_SIZE = 18;

function parseGenres(genresJson: string) {
  try {
    return JSON.parse(genresJson) as { id: number; name: string }[];
  } catch {
    return [];
  }
}

function toMovie(row: DbMovie) {
  return {
    id: row.id,
    title: row.title,
    overview: row.overview,
    poster_path: row.poster_path,
    backdrop_path: row.backdrop_path,
    release_date: row.release_date,
    vote_average: row.vote_average,
    vote_count: row.vote_count,
    runtime: row.runtime,
    tagline: row.tagline,
    status: row.status,
    genres: parseGenres(row.genres),
    popularity: row.popularity,
  };
}

function paginate(total: number, page: number) {
  return {
    page,
    total_pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
    total_results: total,
  };
}

moviesRouter.get('/health', (_req, res) => {
  const count = (db.prepare('SELECT COUNT(*) as count FROM movies').get() as { count: number }).count;
  res.json({ ok: true, movies: count });
});

moviesRouter.get('/recommended', (_req, res) => {
  const rows = db.prepare(`
    SELECT * FROM movies
    WHERE vote_average > 0
    ORDER BY vote_average DESC, vote_count DESC, popularity DESC
    LIMIT 10
  `).all() as DbMovie[];

  res.json({ results: rows.map(toMovie) });
});

moviesRouter.get('/search', (req, res) => {
  const query = String(req.query.q ?? '').trim();
  const page = Math.max(1, Number(req.query.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;

  if (!query) {
    res.json({ page: 1, results: [], total_pages: 0, total_results: 0 });
    return;
  }

  const searchTerm = `%${query}%`;
  const total = (db.prepare(
    'SELECT COUNT(*) as count FROM movies WHERE title LIKE ? OR overview LIKE ?',
  ).get(searchTerm, searchTerm) as { count: number }).count;

  const rows = db.prepare(`
    SELECT * FROM movies
    WHERE title LIKE ? OR overview LIKE ?
    ORDER BY vote_average DESC, popularity DESC
    LIMIT ? OFFSET ?
  `).all(searchTerm, searchTerm, PAGE_SIZE, offset) as DbMovie[];

  res.json({
    ...paginate(total, page),
    results: rows.map(toMovie),
  });
});

moviesRouter.get('/category/:category', (req, res) => {
  const category = String(req.params.category);
  const page = Math.max(1, Number(req.query.page) || 1);
  const offset = (page - 1) * PAGE_SIZE;
  const today = new Date().toISOString().slice(0, 10);

  let countQuery = 'SELECT COUNT(*) as count FROM movies';
  let listQuery = 'SELECT * FROM movies';
  const params: (string | number)[] = [];

  switch (category) {
    case 'trending':
      countQuery += ' WHERE popularity > 0';
      listQuery += ' WHERE popularity > 0 ORDER BY popularity DESC';
      break;
    case 'popular':
      listQuery += ' ORDER BY vote_count DESC, popularity DESC';
      break;
    case 'top_rated':
      countQuery += ' WHERE vote_count >= 100';
      listQuery += ' WHERE vote_count >= 100 ORDER BY vote_average DESC, vote_count DESC';
      break;
    case 'upcoming':
      countQuery += ' WHERE release_date > ?';
      listQuery += ' WHERE release_date > ? ORDER BY release_date ASC';
      params.push(today);
      break;
    default:
      res.status(400).json({ error: 'Invalid category' });
      return;
  }

  const total = (db.prepare(countQuery).get(...params) as { count: number }).count;
  const rows = db.prepare(`${listQuery} LIMIT ? OFFSET ?`).all(...params, PAGE_SIZE, offset) as DbMovie[];

  res.json({
    ...paginate(total, page),
    results: rows.map(toMovie),
  });
});

moviesRouter.get('/:id', (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare('SELECT * FROM movies WHERE id = ?').get(id) as DbMovie | undefined;

  if (!row) {
    res.status(404).json({ error: 'Movie not found' });
    return;
  }

  const cast = db.prepare(
    'SELECT * FROM cast_members WHERE movie_id = ? LIMIT 8',
  ).all(id) as DbCastMember[];

  res.json({
    ...toMovie(row),
    credits: {
      cast: cast.map((member) => ({
        id: member.tmdb_id ?? member.id,
        name: member.name,
        character: member.character,
        profile_path: member.profile_path,
      })),
    },
  });
});

moviesRouter.post('/', async (req, res) => {
  const {
    title,
    overview = '',
    poster_path = null,
    backdrop_path = null,
    release_date = '',
    vote_average = 0,
    vote_count = 0,
    runtime = 0,
    tagline = '',
    status = 'Released',
    genres = [],
    popularity = 50,
    tmdb_id = null,
    cast = [],
  } = req.body ?? {};

  if (!title || typeof title !== 'string') {
    res.status(400).json({ error: 'title is required' });
    return;
  }

  const result = db.prepare(`
    INSERT INTO movies (
      tmdb_id, title, overview, poster_path, backdrop_path, release_date,
      vote_average, vote_count, runtime, tagline, status, genres, popularity
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    tmdb_id,
    title.trim(),
    overview,
    poster_path,
    backdrop_path,
    release_date,
    vote_average,
    vote_count,
    runtime,
    tagline,
    status,
    JSON.stringify(genres),
    popularity,
  );

  const movieId = Number(result.lastInsertRowid);

  for (const member of cast) {
    db.prepare(`
      INSERT INTO cast_members (movie_id, tmdb_id, name, character, profile_path)
      VALUES (?, ?, ?, ?, ?)
    `).run(movieId, member.tmdb_id ?? null, member.name, member.character ?? '', member.profile_path ?? null);
  }

  const row = db.prepare('SELECT * FROM movies WHERE id = ?').get(movieId) as DbMovie;
  res.status(201).json(toMovie(row));
});

moviesRouter.post('/seed', async (_req, res) => {
  try {
    const count = await seedDatabase(true);
    res.json({ ok: true, movies: count });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Seed failed' });
  }
});
