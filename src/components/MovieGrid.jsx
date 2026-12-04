import MovieCard from './MovieCard';

export default function MovieGrid({ movies, onSelect }) {
  if (movies.length === 0) return null;

  return (
    <div className="movie-grid">
      {movies.map((m) => (
        <MovieCard key={m.id} movie={m} onClick={() => onSelect(m)} />
      ))}
    </div>
  );
}