import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import { getMovieCount } from './db.js';
import { moviesRouter } from './routes/movies.js';
import { syncAllPosters } from './posters.js';
import { seedDatabase } from './seed.js';

const PORT = Number(process.env.PORT) || 3001;
const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, movies: getMovieCount() });
});

app.use('/api/movies', moviesRouter);

async function start() {
  await seedDatabase();
  await syncAllPosters();

  app.listen(PORT, () => {
    console.log(`Movie search server running at http://localhost:${PORT}`);
    console.log(`Movies in database: ${getMovieCount()}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
