import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './db.js';
import type { DbMovie } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const postersDir = path.join(__dirname, '..', 'public', 'posters');
const TMDB_IMAGE = 'https://image.tmdb.org/t/p/w500';
const TMDB_API_KEY = process.env.TMDB_API_KEY;

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function hashColor(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 65%, 45%)`;
}

function hashColorLight(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 55%, 22%)`;
}

function wrapTitle(title: string, max = 18): string[] {
  const words = title.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > max && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

export function generatePosterSvg(movie: Pick<DbMovie, 'title' | 'release_date' | 'vote_average'>): string {
  const year = movie.release_date ? movie.release_date.slice(0, 4) : '';
  const color = hashColor(movie.title);
  const dark = hashColorLight(movie.title);
  const lines = wrapTitle(movie.title);
  const lineY = lines.length === 1 ? 300 : lines.length === 2 ? 285 : 270;
  const tspans = lines
    .map((line, i) => `<tspan x="100" dy="${i === 0 ? 0 : 28}">${escapeXml(line)}</tspan>`)
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="500" height="750" viewBox="0 0 200 375">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${color}" />
      <stop offset="100%" stop-color="${dark}" />
    </linearGradient>
  </defs>
  <rect width="200" height="375" fill="url(#bg)" />
  <rect x="12" y="12" width="176" height="351" rx="8" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1" />
  <text x="100" y="60" text-anchor="middle" fill="rgba(255,255,255,0.5)" font-family="Georgia, serif" font-size="11" letter-spacing="2">CINEFIND</text>
  <text x="100" y="${lineY}" text-anchor="middle" fill="#ffffff" font-family="Georgia, serif" font-size="16" font-weight="700">${tspans}</text>
  ${year ? `<text x="100" y="340" text-anchor="middle" fill="rgba(255,255,255,0.7)" font-family="Arial, sans-serif" font-size="12">${year}</text>` : ''}
  ${movie.vote_average > 0 ? `<text x="100" y="358" text-anchor="middle" fill="#f5c518" font-family="Arial, sans-serif" font-size="11">★ ${movie.vote_average.toFixed(1)}</text>` : ''}
</svg>`;
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function fetchTmdbPoster(tmdbId: number): Promise<string | null> {
  if (!TMDB_API_KEY) return null;

  const url = `https://api.themoviedb.org/3/movie/${tmdbId}?api_key=${TMDB_API_KEY}`;
  const response = await fetch(url);
  if (!response.ok) return null;

  const data = await response.json() as { poster_path?: string | null };
  if (!data.poster_path) return null;

  const imageRes = await fetch(`${TMDB_IMAGE}${data.poster_path}`);
  if (!imageRes.ok) return null;

  const buffer = Buffer.from(await imageRes.arrayBuffer());
  const filePath = path.join(postersDir, `${tmdbId}.jpg`);
  fs.writeFileSync(filePath, buffer);
  return `/posters/${tmdbId}.jpg`;
}

async function createPosterForMovie(movie: DbMovie): Promise<string> {
  if (!fs.existsSync(postersDir)) {
    fs.mkdirSync(postersDir, { recursive: true });
  }

  if (movie.tmdb_id) {
    const tmdbPoster = path.join(postersDir, `${movie.tmdb_id}.jpg`);
    if (fs.existsSync(tmdbPoster)) {
      return `/posters/${movie.tmdb_id}.jpg`;
    }

    try {
      const remote = await fetchTmdbPoster(movie.tmdb_id);
      if (remote) return remote;
    } catch {
      // fall through to SVG
    }
  }

  const slug = slugify(movie.title);
  const svgPath = path.join(postersDir, `${slug}.svg`);
  fs.writeFileSync(svgPath, generatePosterSvg(movie));
  return `/posters/${slug}.svg`;
}

export async function syncAllPosters(): Promise<number> {
  const movies = db.prepare('SELECT * FROM movies').all() as DbMovie[];
  const update = db.prepare('UPDATE movies SET poster_path = ? WHERE id = ?');

  let updated = 0;
  for (const movie of movies) {
    const posterPath = await createPosterForMovie(movie);
    update.run(posterPath, movie.id);
    updated++;
    console.log(`Poster added: ${movie.title} -> ${posterPath}`);
  }

  return updated;
}

if (process.argv[1]?.includes('posters')) {
  syncAllPosters()
    .then((count) => {
      console.log(`Updated posters for ${count} movies.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
