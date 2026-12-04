const API_BASE = '/.netlify/functions/movies';

export async function getPopularMovies() {
  const res = await fetch(`${API_BASE}?action=popular`);
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
  const json = await res.json();
  return normalizeTMDBMovies(json.data || []);
}

export async function searchMovies(query) {
  const res = await fetch(`${API_BASE}?action=search&query=${encodeURIComponent(query)}`);
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
  const json = await res.json();
  return normalizeTMDBMovies(json.data || []);
}

export async function getMovieDetails(movieId) {
  const res = await fetch(`${API_BASE}?action=details&movieId=${movieId}`);
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
  const json = await res.json();
  return normalizeTMDBMovie(json.data);
}

export async function findTorrents(title, year) {
  const res = await fetch(
    `${API_BASE}?action=torrents&title=${encodeURIComponent(title)}${year ? `&year=${year}` : ''}`
  );
  if (!res.ok) throw new Error(`Failed to fetch torrents: ${res.status}`);
  const json = await res.json();
  return json.data || [];
}

/**
 * Download torrent file via Netlify proxy.
 * Falls back to direct YTS link if proxy fails.
 */
export async function downloadTorrentFile(torrentHash) {
  // Try Netlify proxy first
  try {
    const res = await fetch(`${API_BASE}?action=download-torrent&torrentHash=${torrentHash}`);
    if (res.ok) {
      const blob = await res.blob();
      if (blob.size > 100) {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${torrentHash}.torrent`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        return;
      }
    }
  } catch (err) {
    console.warn('Proxy download failed, trying direct:', err.message);
  }

  // Fallback: open direct YTS link in new tab
  const directUrl = `https://yts.mx/torrent/download/${torrentHash}`;
  const link = document.createElement('a');
  link.href = directUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.download = `${torrentHash}.torrent`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function getPosterUrl(path, size = 'w500') {
  if (!path) return 'https://via.placeholder.com/500x750?text=No+Poster';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export function getBackdropUrl(path) {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/original${path}`;
}

function normalizeTMDBMovies(movies) {
  return movies.map(normalizeTMDBMovie);
}

function normalizeTMDBMovie(m) {
  return {
    id: m.id,
    title: m.title || m.name || 'Unknown',
    year: m.release_date ? m.release_date.split('-')[0] : '—',
    rating: m.vote_average ? m.vote_average.toFixed(1) : 'N/A',
    poster: getPosterUrl(m.poster_path),
    backdrop: getBackdropUrl(m.backdrop_path),
    overview: m.overview || 'No description available.',
    genres: m.genre_ids ? m.genre_ids.slice(0, 3).map(idToGenre) : [],
    runtime: m.runtime || null,
    language: m.original_language?.toUpperCase() || 'EN',
    originalTitle: m.title || m.name,
  };
}

function idToGenre(id) {
  const genres = {
    28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
    80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
    14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
    9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi', 53: 'Thriller',
    10752: 'War', 37: 'Western',
  };
  return genres[id] || 'Other';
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