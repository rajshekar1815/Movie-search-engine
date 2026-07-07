const IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const posterUrl = (
  path: string | null,
  size: 'w342' | 'w500' | 'original' = 'w500',
): string | null => {
  if (!path) return null;
  if (path.startsWith('/posters/') || path.startsWith('http')) return path;
  return `${IMAGE_BASE}/${size}${path}`;
};

export const backdropUrl = (
  path: string | null,
  size: 'w780' | 'w1280' | 'original' = 'w1280',
): string | null => {
  if (!path) return null;
  if (path.startsWith('/posters/') || path.startsWith('http')) return path;
  return `${IMAGE_BASE}/${size}${path}`;
};

export const profileUrl = (path: string | null): string | null => {
  if (!path) return null;
  if (path.startsWith('/posters/') || path.startsWith('http')) return path;
  return `${IMAGE_BASE}/w185${path}`;
};
