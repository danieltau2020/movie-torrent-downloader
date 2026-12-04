import { useState, useEffect } from 'react';
import {
  getMovieDetails,
  findTorrents,
  buildMagnet,
  downloadTorrentFile,
} from '../api/movies';

export default function MovieDetail({ movie, onBack }) {
  const [details, setDetails] = useState(null);
  const [torrents, setTorrents] = useState([]);
  const [loadingTorrents, setLoadingTorrents] = useState(true);
  const [copiedHash, setCopiedHash] = useState(null);
  const [downloadingHash, setDownloadingHash] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [fullDetails, ytsResults] = await Promise.all([
          getMovieDetails(movie.id),
          findTorrents(movie.originalTitle, movie.year),
        ]);
        if (!cancelled) {
          setDetails(fullDetails);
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

  const handleCopyMagnet = async (torrent) => {
    const magnet = buildMagnet(torrent, movie.title);
    try {
      await navigator.clipboard.writeText(magnet);
      setCopiedHash(torrent.hash);
      setTimeout(() => setCopiedHash(null), 2000);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = magnet;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      setCopiedHash(torrent.hash);
      setTimeout(() => setCopiedHash(null), 2000);
    }
  };

  const handleDownloadTorrent = async (torrent) => {
    setDownloadingHash(torrent.hash);
    try {
      await downloadTorrentFile(torrent.hash);
    } catch (err) {
      alert('Failed to download torrent file. Try the magnet link instead.');
    } finally {
      setDownloadingHash(null);
    }
  };

  const handleMagnetClick = (torrent) => {
    const magnet = buildMagnet(torrent, movie.title);
    window.location.href = magnet;
  };

  const director = details?.credits?.crew?.find((c) => c.job === 'Director')?.name;
  const cast = details?.credits?.cast?.slice(0, 5).map((c) => c.name).join(', ');

  return (
    <div className="movie-detail">
      <button className="back-btn" onClick={onBack}>← Back to results</button>

      {movie.backdrop && (
        <div className="backdrop" style={{ backgroundImage: `url(${movie.backdrop})` }} />
      )}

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
            <div className="no-torrents">
              <p>No torrents found for this title on YTS.</p>
              <p className="torrent-tip">
                💡 <strong>Tip:</strong> Try searching for the movie directly using the search bar above,
                or check back later as torrents are added regularly.
              </p>
            </div>
          ) : (
            <ul className="torrent-list">
              {torrents.map((t, i) => {
                const isCopied = copiedHash === t.hash;
                const isDownloading = downloadingHash === t.hash;
                return (
                  <li key={i} className="torrent-item">
                    <div className="torrent-meta">
                      <span className="quality">{t.quality}</span>
                      <span className="type">{t.type || 'bluray'}</span>
                      <span className="size">{t.size}</span>
                      {t.video_codec && <span className="codec">{t.video_codec}</span>}
                    </div>
                    <div className="torrent-actions">
                      <button
                        className="btn magnet"
                        onClick={() => handleMagnetClick(t)}
                        title="Open in torrent client"
                      >
                        🧲 Magnet
                      </button>
                      <button
                        className="btn copy"
                        onClick={() => handleCopyMagnet(t)}
                        title="Copy magnet link to clipboard"
                      >
                        {isCopied ? '✅ Copied!' : '📋 Copy'}
                      </button>
                      <button
                        className="btn file"
                        onClick={() => handleDownloadTorrent(t)}
                        disabled={isDownloading}
                        title="Download .torrent file"
                      >
                        {isDownloading ? '⏳ Downloading...' : '💾 .torrent'}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="download-help">
            <h4>📖 How to Download</h4>
            <ol>
              <li><strong>Magnet:</strong> Opens your torrent client (qBittorrent, uTorrent, etc.)</li>
              <li><strong>Copy:</strong> Copies magnet link — paste it into your torrent client manually</li>
              <li><strong>.torrent:</strong> Downloads a file — open it with your torrent client</li>
            </ol>
            <p className="torrent-tip">
              ⚠️ Don't have a torrent client? Download <a href="https://www.qbittorrent.org/" target="_blank" rel="noreferrer">qBittorrent</a> (free & open source)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}