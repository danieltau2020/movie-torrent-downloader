import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import MovieGrid from './components/MovieGrid';
import MovieDetail from './components/MovieDetail';
import { getPopularMovies, searchMovies } from './api/movies';

export default function App() {
  const [movies, setMovies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  useEffect(() => {
    loadPopularMovies();
  }, []);

  const loadPopularMovies = async () => {
    setLoading(true);
    setError('');
    try {
      const results = await getPopularMovies();
      setMovies(results);
      if (results.length === 0) setError('No movies found.');
    } catch (err) {
      setError(err.message || 'Something went wrong.');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (term) => {
    setQuery(term);
    setSelected(null);
    setError('');

    if (!term.trim()) {
      loadPopularMovies();
      return;
    }

    setLoading(true);
    try {
      const results = await searchMovies(term);
      setMovies(results);
      if (results.length === 0) setError(`No movies found for "${term}".`);
    } catch (err) {
      setError(err.message || 'Something went wrong.');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setQuery('');
    loadPopularMovies();
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎬 Movie Torrent Finder</h1>
        <p className="subtitle">Browse movies • Find torrents • Download magnet or .torrent</p>
        <SearchBar onSearch={handleSearch} onClear={handleClear} initial={query} />
      </header>

      <main className="app-main">
        {loading && <div className="status">⏳ Loading movies...</div>}
        {error && (
          <div className="status error">
            ⚠️ {error}
            <button className="retry-btn" onClick={loadPopularMovies}>🔄 Retry</button>
          </div>
        )}

        {!selected && !loading && <MovieGrid movies={movies} onSelect={setSelected} />}

        {selected && (
          <MovieDetail movie={selected} onBack={() => setSelected(null)} />
        )}
      </main>

      <footer className="app-footer">
        <p>
          Movie data from <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">TMDB</a> •
          Torrents from <a href="https://yts.mx" target="_blank" rel="noreferrer">YTS</a>.
          Respect copyright laws in your country.
        </p>
      </footer>
    </div>
  );
}