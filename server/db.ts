import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, '..', 'data');
const dbPath = path.join(dataDir, 'movies.db');

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS movies (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tmdb_id INTEGER UNIQUE,
    title TEXT NOT NULL,
    overview TEXT DEFAULT '',
    poster_path TEXT,
    backdrop_path TEXT,
    release_date TEXT DEFAULT '',
    vote_average REAL DEFAULT 0,
    vote_count INTEGER DEFAULT 0,
    runtime INTEGER DEFAULT 0,
    tagline TEXT DEFAULT '',
    status TEXT DEFAULT 'Released',
    genres TEXT DEFAULT '[]',
    popularity REAL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS cast_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    movie_id INTEGER NOT NULL,
    tmdb_id INTEGER,
    name TEXT NOT NULL,
    character TEXT DEFAULT '',
    profile_path TEXT,
    FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_movies_title ON movies(title);
  CREATE INDEX IF NOT EXISTS idx_movies_release_date ON movies(release_date);
  CREATE INDEX IF NOT EXISTS idx_movies_popularity ON movies(popularity);
  CREATE INDEX IF NOT EXISTS idx_movies_vote_average ON movies(vote_average);
`);

export interface DbMovie {
  id: number;
  tmdb_id: number | null;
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
  genres: string;
  popularity: number;
}

export interface DbCastMember {
  id: number;
  movie_id: number;
  tmdb_id: number | null;
  name: string;
  character: string;
  profile_path: string | null;
}

export function getMovieCount(): number {
  const row = db.prepare('SELECT COUNT(*) as count FROM movies').get() as { count: number };
  return row.count;
}
