export default function MediaTypeToggle({ value, onChange }) {
  return (
    <div className="media-type-toggle">
      <button
        type="button"
        className={`toggle-btn ${value === 'movie' ? 'active' : ''}`}
        onClick={() => onChange('movie')}
      >
        🎬 Movies
      </button>
      <button
        type="button"
        className={`toggle-btn ${value === 'tv' ? 'active' : ''}`}
        onClick={() => onChange('tv')}
      >
        📺 TV Series
      </button>
    </div>
  );
}