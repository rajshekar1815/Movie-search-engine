Intern ID: CITS6474
# CineFind — Movie Search Engine

A movie search website with a **local backend server** and SQLite database. Search and browse movies stored on your server — no frontend API key required.

## Features

- **Local server** — Express API with SQLite movie database
- **Search** — Find movies by title or overview
- **Browse** — Trending, Popular, Top Rated, and Upcoming categories
- **Movie details** — Ratings, genres, runtime, overview, and cast
- **Auto-seed** — 20+ classic films loaded on first server start
- **Optional TMDB sync** — Add hundreds more movies with a server-side API key

## Quick start

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start server + website**

   ```bash
   npm run dev
   ```

   - API server: `http://localhost:3001`
   - Website: `http://localhost:5173`

3. **Search movies** in the browser — the catalog is seeded automatically.

## Optional: load more movies from TMDB

Add a free key to `.env` (copy from `.env.example`):

```env
TMDB_API_KEY=your_api_key_here
```

Then re-seed:

```bash
npm run seed:force
```

## API endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Server status and movie count |
| GET | `/api/movies/search?q=batman&page=1` | Search movies |
| GET | `/api/movies/category/trending` | Browse by category |
| GET | `/api/movies/:id` | Movie details with cast |
| POST | `/api/movies` | Add a new movie |
| POST | `/api/movies/seed` | Re-seed the database |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start server + frontend |
| `npm run dev:server` | API server only |
| `npm run dev:client` | Frontend only |
| `npm run seed:force` | Rebuild movie catalog |
| `npm run build` | Build frontend for production |

## Project structure

```
server/
├── index.ts           # Express server entry
├── db.ts              # SQLite setup
├── seed.ts            # Movie seeding logic
├── routes/movies.ts   # REST API routes
└── data/static-movies.ts

src/
├── api/movies.ts      # Frontend API client
├── components/        # UI components
└── App.tsx            # Main application
```
