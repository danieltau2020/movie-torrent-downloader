const BASE_URL = 'https://yts.mx/api/v2';

/**
 * Search movies by query.
 * Returns array of movie objects or throws on error.
 */
export async function searchMovies(query, { limit = 20, sortBy = 'date_added' } = {}) {
  if (!query || !query.trim()) return [];

  const params = new URLSearchParams({
    query_term: query.trim(),
    limit: String(limit),
    sort_by: sortBy,
    order_by: 'desc',
  });

  const res = await fetch(`${BASE_URL}/list_movies.json?${params}`);
  if (!res.ok) throw new Error(`API error: ${res.status}`);

  const data = await res.json();
  if (data.status !== 'ok') throw new Error(data.status_message || 'Unknown API error');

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