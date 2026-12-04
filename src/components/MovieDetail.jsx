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
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [downloadingIndex, setDownloadingIndex] = useState(null);
  const [toast, setToast] = useState(null);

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

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
  };

  const handleCopyMagnet = async (torrent, index) => {
    const magnet = buildMagnet(torrent, movie.title);
    try {
      await navigator.clipboard.writeText(magnet);
    } catch (err) {
      const textArea = document.createElement('textarea');
      textArea.value = magnet;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
    }
    setCopiedIndex(index);
    showToast('✅ Magnet link copied! Paste it into your torrent client (qBittorrent, uTorrent, etc.)', 'success');
    setTimeout(() => setCopiedIndex(null), 2500);
  };

  const handleDownloadTorrent = async (torrent, index) => {
    setDownloadingIndex(index);
    try {
      await downloadTorrentFile(torrent.hash);
      showToast('✅ .torrent file downloaded! Open it with your torrent client.', 'success');
    } catch (err) {
      showToast(
        '❌ .torrent download unavailable. YTS servers are blocked in your region. Use the Magnet or Copy button instead — they work everywhere!',
        'error'
      );
    } finally {
      setDownloadingIndex(null);
    }
  };

  const handleMagnetClick = async (torrent, index) => {
    const magnet = buildMagnet(torrent, movie.title);

    // Try to open magnet link
    window.location.href = magnet;

    // Also copy to clipboard as fallback
    try {
      await navigator.clipboard.writeText(magnet);
      showToast(
        '🧲 Magnet link opened + copied to clipboard. If your torrent client did not launch, paste the link manually.',
        'info'
      );
    } catch {
      showToast(
        '🧲 Magnet link opened. If nothing happened, use the Copy button to get the link manually.',
        'info'
      );
    }
  };

  const director = details?.credits?.crew?.find((c) => c.job === 'Director')?.name;
  const cast = details?.credits?.cast?.slice(0, 5).map((c) => c.name).join(', ');

  return (
    <div className="movie-detail">
      <button className="back-btn" onClick={onBack}>← Back to results</button>

      {movie.backdrop && (
        <div className="backdrop" style={{ backgroundImage: `url(${movie.backdrop})` }} />
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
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
            <>
              <div className="torrent-notice">
                ⚠️ <strong>YTS.mx is blocked in your region.</strong> The .torrent button may not work.
                Use <strong>Magnet</strong> or <strong>Copy</strong> buttons instead — they work everywhere!
              </div>
              <ul className="torrent-list">
                {torrents.map((t, i) => {
                  const isCopied = copiedIndex === i;
                  const isDownloading = downloadingIndex === i;
                  return (
                    <li key={`${t.hash}-${i}`} className="torrent-item">
                      <div className="torrent-meta">
                        <span className="quality">{t.quality}</span>
                        <span className="type">{t.type || 'bluray'}</span>
                        <span className="size">{t.size}</span>
                        {t.video_codec && <span className="codec">{t.video_codec}</span>}
                      </div>
                      <div className="torrent-actions">
                        <button
                          className="btn magnet"
                          onClick={() => handleMagnetClick(t, i)}
                          title="Open in torrent client"
                        >
                          🧲 Magnet
                        </button>
                        <button
                          className="btn copy"
                          onClick={() => handleCopyMagnet(t, i)}
                          title="Copy magnet link to clipboard"
                        >
                          {isCopied ? '✅ Copied!' : '📋 Copy'}
                        </button>
                        <button
                          className="btn file"
                          onClick={() => handleDownloadTorrent(t, i)}
                          disabled={isDownloading}
                          title="Download .torrent file (may not work if YTS is blocked)"
                        >
                          {isDownloading ? '⏳ Downloading...' : '💾 .torrent'}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </>
          )}

          <div className="download-help">
            <h4>📖 How to Download</h4>
            <ol>
              <li><strong>🧲 Magnet (Recommended):</strong> Opens your torrent client directly</li>
              <li><strong>📋 Copy:</strong> Copies magnet link — paste it into your torrent client manually</li>
              <li><strong>💾 Torrent:</strong> Downloads a file — may not work if YTS is blocked in your region</li>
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