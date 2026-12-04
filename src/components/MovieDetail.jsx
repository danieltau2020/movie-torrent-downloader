import { buildMagnet, torrentFileUrl } from '../api/yts';

export default function MovieDetail({ movie, onBack }) {
  const torrents = movie.torrents || [];
  const poster = movie.large_cover_image || movie.medium_cover_image;

  return (
    <div className="movie-detail">
      <button className="back-btn" onClick={onBack}>← Back to results</button>

      <div className="detail-layout">
        {poster && (
          <img src={poster} alt={movie.title} className="detail-poster" />
        )}

        <div className="detail-info">
          <h2>{movie.title} <span className="year">({movie.year})</span></h2>
          <p className="meta">
            {movie.rating?.toFixed(1)} ★ • {movie.runtime} min •{' '}
            {movie.genres?.join(', ')} • {movie.language?.toUpperCase()}
          </p>
          <p className="synopsis">{movie.description_full || movie.description || 'No synopsis available.'}</p>

          <h3>📥 Available Torrents</h3>
          {torrents.length === 0 ? (
            <p className="no-torrents">No torrents available for this movie.</p>
          ) : (
            <ul className="torrent-list">
              {torrents.map((t, i) => {
                const magnet = buildMagnet(t, movie.title);
                const file = torrentFileUrl(t.hash);
                return (
                  <li key={i} className="torrent-item">
                    <div className="torrent-meta">
                      <span className="quality">{t.quality}</span>
                      <span className="type">{t.type || 'movie'}</span>
                      <span className="size">{t.size}</span>
                      {t.video_codec && <span className="codec">{t.video_codec}</span>}
                      {t.bit_depth && <span className="bit">{t.bit_depth}bit</span>}
                    </div>
                    <div className="torrent-actions">
                      <a
                        href={magnet}
                        className="btn magnet"
                        title="Open in your torrent client"
                      >
                        🧲 Magnet
                      </a>
                      <a
                        href={file}
                        className="btn file"
                        download
                        title="Download .torrent file"
                      >
                        💾 .torrent
                      </a>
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