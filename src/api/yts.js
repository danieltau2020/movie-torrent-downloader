// Call our Netlify Function instead of YTS directly
const API_BASE = '/.netlify/functions/movies';

/**
 * Fetch movies from our Netlify Function proxy.
 */
export async function searchMovies(query, { limit = 20, sortBy = 'like_count' } = {}) {
  const params = new URLSearchParams({
    limit: String(limit),
    sort_by: sortBy,
  });

  if (query && query.trim()) {
    params.set('query', query.trim());
  }

  const url = `${API_BASE}?${params}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch movies: ${res.status}`);
  }

  const data = await res.json();
  if (data.status !== 'ok') {
    throw new Error(data.status_message || 'Unknown API error');
  }

  return data.data?.movies || [];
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