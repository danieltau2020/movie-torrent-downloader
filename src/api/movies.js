import { genreName } from '../data/genres';

const API_BASE = '/.netlify/functions/movies';

export async function browseMovies({ mediaType = 'movie', genreId = '', page = 1, sortBy = 'popularity.desc' } = {}) {
  const params = new URLSearchParams({
    action: 'browse',
    page: String(page),
    sort_by: sortBy,
    media_type: mediaType,
  });
  if (genreId) params.set('genre', genreId);

  const res = await fetch(`${API_BASE}?${params}`);
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
  const json = await res.json();
  return {
    movies: normalizeTMDBMovies(json.results || [], mediaType),
    totalPages: json.total_pages || 0,
    page: json.page || page,
  };
}

export async function searchMovies(query, page = 1, mediaType = 'movie') {
  const params = new URLSearchParams({
    action: 'search',
    query,
    page: String(page),
    media_type: mediaType,
  });

  const res = await fetch(`${API_BASE}?${params}`);
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
  const json = await res.json();
  return {
    movies: normalizeTMDBMovies(json.results || [], mediaType),
    totalPages: json.total_pages || 0,
    page: json.page || page,
  };
}

export async function getMovieDetails(movieId, mediaType = 'movie') {
  const res = await fetch(`${API_BASE}?action=details&movieId=${movieId}&media_type=${mediaType}`);
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
  const json = await res.json();
  return normalizeTMDBMovie(json.data, mediaType);
}

export async function findTorrents(title, year) {
  const res = await fetch(
    `${API_BASE}?action=torrents&title=${encodeURIComponent(title)}${year ? `&year=${year}` : ''}`
  );
  if (!res.ok) throw new Error(`Failed to fetch torrents: ${res.status}`);
  const json = await res.json();
  return json.data || [];
}

export async function downloadTorrentFile(torrentHash) {
  const res = await fetch(`${API_BASE}?action=download-torrent&torrentHash=${torrentHash}`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.error || `Server returned ${res.status}`);
  }

  const blob = await res.blob();
  if (blob.size < 100) throw new Error('Downloaded file is too small — likely an error page');

  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${torrentHash}.torrent`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
}

export function getPosterUrl(path, size = 'w500') {
  if (!path) return 'https://via.placeholder.com/500x750?text=No+Poster';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function getBackdropUrl(path) {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/original${path}`;
}

function normalizeTMDBMovies(movies, mediaType = 'movie') {
  return movies.map((m) => normalizeTMDBMovie(m, mediaType));
}

function normalizeTMDBMovie(m, mediaType = 'movie') {
  const isTv = mediaType === 'tv';
  const date = isTv ? m.first_air_date : m.release_date;
  
  return {
    id: m.id,
    title: m.title || m.name || 'Unknown',
    year: date ? date.split('-')[0] : '—',
    rating: m.vote_average ? m.vote_average.toFixed(1) : 'N/A',
    poster: getPosterUrl(m.poster_path),
    backdrop: getBackdropUrl(m.backdrop_path),
    overview: m.overview || 'No description available.',
    genres: m.genre_ids ? m.genre_ids.slice(0, 3).map(genreName) : [],
    runtime: m.runtime || m.episode_run_time?.[0] || null,
    language: m.original_language?.toUpperCase() || 'EN',
    originalTitle: m.title || m.name,
    mediaType: isTv ? 'tv' : 'movie',
  };
}

export function buildMagnet(torrent, movieTitle) {
  const trackers = [
    'udp://open.demonii.com:1337/announce',
    'udp://tracker.openbittorrent.com:80',
    'udp://tracker.ccc.de:80',
    'udp://tracker.opentrackr.org:1337',
    'udp://exodus.desync.com:6969',
    'udp://tracker.leechers-paradise.org:6969',
    'udp://tracker.coppersurfer.tk:6969',
    'udp://tracker.internetwarriors.net:1337',
    'udp://tracker.pirateparty.gr:6969',
  ].map((t) => `&tr=${encodeURIComponent(t)}`).join('');

  return `magnet:?xt=urn:btih:${torrent.hash}&dn=${encodeURIComponent(
    `${movieTitle} ${torrent.quality} ${torrent.type || 'bluray'}`
  )}${trackers}`;
}