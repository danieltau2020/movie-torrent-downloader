import { getPosterUrl } from '../api/movies';

export default function MovieCard({ movie, onClick }) {
  return (
    <article className="movie-card" onClick={onClick}>
      <div className="poster-wrap">
        <img src={movie.poster} alt={movie.title} loading="lazy" />
        <div className="rating">{movie.rating} ★</div>
      </div>
      <div className="info">
        <h3>{movie.title}</h3>
        <p className="meta">{movie.year} • {movie.language}</p>
        <p className="genres">{movie.genres.join(', ') || '—'}</p>
        <p className="summary">
          {movie.overview.length > 90
            ? movie.overview.substring(0, 90) + '...'
            : movie.overview}
        </p>
      </div>
    </article>
  );
}