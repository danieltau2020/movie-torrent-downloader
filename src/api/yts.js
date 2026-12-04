// CORS proxy to bypass browser restrictions
const CORS_PROXY = 'https://corsproxy.io/?';
const BASE_URL = 'https://yts.mx/api/v2';

/**
 * Fetch movies from YTS API (with CORS proxy fallback).
 */
async function fetchFromAPI(url) {
  // Try direct first, then fallback to CORS proxy
  const urls = [url, `${CORS_PROXY}${encodeURIComponent(url)}`];

  for (const target of urls) {
    try {
      const res = await fetch(target, {
        headers: { 'Accept': 'application/json' },
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (data.status === 'ok') return data.data?.movies || [];
    } catch (err) {
      console.warn('Fetch failed for:', target, err.message);
    }
  }
  throw new Error('NetworkError when attempting to fetch resource. The YTS API may be temporarily unavailable.');
}

/**
 * Search movies by query. If query is empty, returns popular movies.
 */
export async function searchMovies(query, { limit = 20, sortBy = 'like_count' } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    sort_by: sortBy,
    order_by: 'desc',
    with_rt_ratings: 'true',
  });

  if (query && query.trim()) {
    params.set('query_term', query.trim());
  }

  const url = `${BASE_URL}/list_movies.json?${params}`;
  return fetchFromAPI(url);
}

/**
 * Build a magnet link from a torrent entry.
 */
export function buildMagnet(torrent, movieTitle) {
  const trackers = [
    'udp://open.demonii.com:1337/announce',
    'udp://tracker.openbittorrent.com:80',
    'udp://tracker.ccc.de:80',
    'udp://tracker.opentrackr.org:1337',
    'udp://exodus.desync.com:6969',
  ].map((t) => `&tr=${encodeURIComponent(t)}`).join('');

  return `magnet:?xt=urn:btih:${torrent.hash}&dn=${encodeURIComponent(
    `${movieTitle} ${torrent.quality}`
  )}${trackers}`;
}

/**
 * Direct .torrent file download URL.
 */
export function torrentFileUrl(hash) {
  return `https://yts.mx/torrent/download/${hash.toUpperCase()}`;
}