export default function MovieCard({ movie, onClick }) {
  const poster =
    movie.medium_cover_image ||
    movie.large_cover_image ||
    'https://via.placeholder.com/300x450?text=No+Poster';

  return (
    <article className="movie-card" onClick={onClick}>
      <div className="poster-wrap">
        <img src={poster} alt={movie.title} loading="lazy" />
        <div className="rating">{movie.rating?.toFixed(1) ?? 'N/A'} ★</div>
      </div>
      <div className="info">
        <h3>{movie.title}</h3>
        <p className="meta">
          {movie.year} • {movie.runtime ? `${movie.runtime}m` : '—'}
        </p>
        <p className="genres">
          {movie.genres?.slice(0, 2).join(', ') || '—'}
        </p>
        <p className="summary">
          {movie.summary
            ? movie.summary.length > 80
              ? movie.summary.substring(0, 80) + '...'
              : movie.summary
            : 'No description available.'}
        </p>
      </div>
    </article>
  );
}