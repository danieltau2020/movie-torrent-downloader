const TMDB_API_KEY = process.env.TMDB_API_KEY || '';
const TMDB_BASE = 'https://api.themoviedb.org/3';

const YTS_MIRRORS = [
  'https://yts.bz/api/v2',
  'https://yts.gg/api/v2',
  'https://yts.lt/api/v2',
  'https://yts.ag/api/v2',
  'https://yts.am/api/v2',
];

const YTS_DOWNLOAD_MIRRORS = [
  'https://yts.bz/torrent/download',
  'https://yts.gg/torrent/download',
  'https://yts.lt/torrent/download',
  'https://yts.ag/torrent/download',
  'https://yts.am/torrent/download',
];

async function fetchTMDB(endpoint, params = {}) {
  if (!TMDB_API_KEY) throw new Error('TMDB_API_KEY not configured');

  const query = new URLSearchParams({
    api_key: TMDB_API_KEY,
    language: 'en-US',
    include_adult: 'false',
    ...params,
  });

  const res = await fetch(`${TMDB_BASE}${endpoint}?${query}`, {
    headers: { 'Accept': 'application/json' },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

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
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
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

const capPages = (n) => Math.min(Number(n) || 0, 500);

export async function handler(event, context) {
  const {
    action, query, movieId, title, year, torrentHash,
    page = '1', genre = '', sort_by = 'popularity.desc', media_type = 'movie',
  } = event.queryStringParameters || {};

  try {
    // Action 1: Browse / discover (Movies or TV)
    if (action === 'browse') {
      const endpoint = media_type === 'tv' ? '/discover/tv' : '/discover/movie';
      const params = { page, sort_by };
      if (genre) params.with_genres = genre;

      const data = await fetchTMDB(endpoint, params);
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({
          source: 'tmdb',
          page: Number(data.page) || Number(page),
          total_pages: capPages(data.total_pages),
          total_results: data.total_results || 0,
          results: data.results || [],
        }),
      };
    }

    // Action 2: Search (Movies or TV)
    if (action === 'search' && query) {
      const endpoint = media_type === 'tv' ? '/search/tv' : '/search/movie';
      const data = await fetchTMDB(endpoint, { query, page });
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({
          source: 'tmdb',
          page: Number(data.page) || Number(page),
          total_pages: capPages(data.total_pages),
          total_results: data.total_results || 0,
          results: data.results || [],
        }),
      };
    }

    // Action 3: Get details (Movies or TV)
    if (action === 'details' && movieId) {
      const endpoint = media_type === 'tv' ? 'tv' : 'movie';
      const data = await fetchTMDB(`/${endpoint}/${movieId}`, {
        append_to_response: 'credits',
      });
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ source: 'tmdb', data }),
      };
    }

    // Action 4: Find torrents (YTS)
    if (action === 'torrents' && title) {
      const searchQuery = year ? `${title} ${year}` : title;
      const movies = await fetchYTS(searchQuery);
      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({ source: 'yts', data: movies }),
      };
    }

    // Action 5: Proxy torrent file download
    if (action === 'download-torrent' && torrentHash) {
      for (const base of YTS_DOWNLOAD_MIRRORS) {
        try {
          const res = await fetch(`${base}/${torrentHash}`, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
              'Accept': 'application/x-bittorrent,application/octet-stream,*/*',
              'Referer': 'https://yts.bz/',
            },
            signal: AbortSignal.timeout(15000),
            redirect: 'follow',
          });

          if (res.ok) {
            const contentType = res.headers.get('content-type') || '';
            const buffer = await res.arrayBuffer();
            if (
              contentType.includes('application/x-bittorrent') ||
              contentType.includes('application/octet-stream') ||
              (buffer.byteLength > 1000 && !contentType.includes('text/html'))
            ) {
              return {
                statusCode: 200,
                headers: {
                  'Content-Type': 'application/x-bittorrent',
                  'Content-Disposition': `attachment; filename="${torrentHash}.torrent"`,
                  'Access-Control-Allow-Origin': '*',
                  'Cache-Control': 'public, max-age=3600',
                },
                body: Buffer.from(buffer).toString('base64'),
                isBase64Encoded: true,
              };
            }
          }
        } catch (err) {
          console.warn(`Torrent download failed from ${base}:`, err.message);
        }
      }

      return {
        statusCode: 404,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
        body: JSON.stringify({
          error: 'Torrent file unavailable from all YTS mirrors. Use the Magnet or Copy button instead.',
          hash: torrentHash,
        }),
      };
    }

    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid action' }) };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
}