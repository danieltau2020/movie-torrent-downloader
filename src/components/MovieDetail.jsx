import { useState, useEffect } from 'react';
import { getMovieDetails, findTorrents, buildMagnet, torrentFileUrl, getBackdropUrl } from '../api/movies';

export default function MovieDetail({ movie, onBack }) {
  const [details, setDetails] = useState(null);
  const [torrents, setTorrents] = useState([]);
  const [loadingTorrents, setLoadingTorrents] = useState(true);

  useEffect(() => {
    // Load full details + torrents when detail view opens
    let cancelled = false;

    const load = async () => {
      try {
        const [fullDetails, ytsResults] = await Promise.all([
          getMovieDetails(movie.id),
          findTorrents(movie.originalTitle, movie.year),
        ]);
        if (!cancelled) {
          setDetails(fullDetails);
          // Find matching YTS movie (best match by title similarity)
          const match = ytsResults.find((m) =>
            m.title.toLowerCase().includes(movie.originalTitle.toLowerCase().split(' ')[0])
          ) || ytsResults[0];
          setTorrents(match?.torrents || []);
        }
      } catch (err) {
        console.error('Failed to load details/torrents:', err);
      } finally {
        if (!cancelled) setLoadingTorrents(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [movie.id, movie.originalTitle, movie.year]);

  const backdrop = details?.backdrop || movie.backdrop;
  const director = details?.credits?.crew?.find((c) => c.job === 'Director')?.name;
  const cast = details?.credits?.cast?.slice(0, 5).map((c) => c.name).join(', ');

  return (
    <div className="movie-detail">
      <button className="back-btn" onClick={onBack}>← Back to results</button>

      {backdrop && <div className="backdrop" style={{ backgroundImage: `url(${backdrop})` }} />}

      <div className="detail-layout">
        <img src={movie.poster} alt={movie.title} className="detail-poster" />

        <div className="detail-info">
          <h2>{movie.title} <span className="year">({movie.year})</span></h2>
          <p className="meta">
            {movie.rating} ★ • {details?.runtime || movie.runtime || '—'} min • {movie.language}
            {director && ` • Dir: ${director}`}
          </p>
          <p className="genres-detail">{movie.genres.join(' • ')}</p>
          <p className="synopsis">{movie.overview}</p>
          {cast && <p className="cast"><strong>Cast:</strong> {cast}</p>}

          <h3>📥 Available Torrents</h3>
          {loadingTorrents ? (
            <p className="loading-torrents">🔍 Searching for torrents...</p>
          ) : torrents.length === 0 ? (
            <p className="no-torrents">
              No torrents found for this title on YTS. Try searching for it directly or check back later.
            </p>
          ) : (
            <ul className="torrent-list">
              {torrents.map((t, i) => {
                const magnet = buildMagnet(t, movie.title);
                const file = torrentFileUrl(t.hash);
                return (
                  <li key={i} className="torrent-item">
                    <div className="torrent-meta">
                      <span className="quality">{t.quality}</span>
                      <span className="type">{t.type || 'bluray'}</span>
                      <span className="size">{t.size}</span>
                      {t.video_codec && <span className="codec">{t.video_codec}</span>}
                    </div>
                    <div className="torrent-actions">
                      <a href={magnet} className="btn magnet">🧲 Magnet</a>
                      <a href={file} className="btn file" download>💾 .torrent</a>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}