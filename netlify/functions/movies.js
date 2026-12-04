// Netlify Function: TMDB for browsing + YTS for torrents
const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
const TMDB_BASE = 'https://api.themoviedb.org/3';
const YTS_BASE = 'https://yts.mx/api/v2';

const YTS_MIRRORS = [
  'https://yts.mx/api/v2',
  'https://yts.lt/api/v2',
];

/**
 * Fetch from TMDB (browsing/searching)
 */
async function fetchTMDB(endpoint, params = {}) {
  if (!TMDB_API_KEY) {
    throw new Error('TMDB_API_KEY not configured');
  }

  const query = new URLSearchParams({
    api_key: TMDB_API_KEY,
    language: 'en-US',
    ...params,
  });

  const res = await fetch(`${TMDB_BASE}${endpoint}?${query}`, {
    headers: { 'Accept': 'application/json' },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

/**
 * Fetch from YTS (torrent lookup) - tries multiple mirrors
 */
async function fetchYTS(queryTerm) {
  const params = new URLSearchParams({
    query_term: queryTerm,
    limit: '5',
    sort_by: 'like_count',
  });

  for (const base of YTS_MIRRORS) {
    try {
      const res = await fetch(`${base}/list_movies.json?${params}`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.status === 'ok') return data.data?.movies || [];
      }
    } catch (err) {
      console.warn(`YTS mirror failed: ${base}`, err.message);
    }
  }
  return [];
}

export async function handler(event, context) {
  const { action, query, movieId, title, year } = event.queryStringParameters || {};

  try {
    // Action 1: Browse popular movies (TMDB)
    if (action === 'popular') {
      const data = await fetchTMDB('/movie/popular', { page: '1' });
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ source: 'tmdb', data: data.results || [] }),
      };
    }

    // Action 2: Search movies (TMDB)
    if (action === 'search' && query) {
      const data = await fetchTMDB('/search/movie', { query, page: '1' });
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ source: 'tmdb', data: data.results || [] }),
      };
    }

    // Action 3: Get movie details (TMDB)
    if (action === 'details' && movieId) {
      const data = await fetchTMDB(`/movie/${movieId}`, {
        append_to_response: 'credits,videos',
      });
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ source: 'tmdb', data }),
      };
    }

    // Action 4: Find torrents for a movie (YTS)
    if (action === 'torrents' && title) {
      const searchQuery = year ? `${title} ${year}` : title;
      const movies = await fetchYTS(searchQuery);
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ source: 'yts', data: movies }),
      };
    }

    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Invalid action' }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
}