// Netlify Function: Proxies YTS API requests from the server (no CORS issues)
export async function handler(event, context) {
  const { query, limit = 20, sort_by = 'like_count' } = event.queryStringParameters || {};

  const params = new URLSearchParams({
    limit,
    sort_by,
    order_by: 'desc',
    with_rt_ratings: 'true',
  });

  if (query && query.trim()) {
    params.set('query_term', query.trim());
  }

  const ytsUrl = `https://yts.mx/api/v2/list_movies.json?${params}`;

  try {
    const response = await fetch(ytsUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; MovieApp/1.0)',
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      return {
        statusCode: response.status,
        body: JSON.stringify({ error: 'YTS API returned an error' }),
      };
    }

    const data = await response.json();

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
      },
      body: JSON.stringify(data),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message }),
    };
  }
}