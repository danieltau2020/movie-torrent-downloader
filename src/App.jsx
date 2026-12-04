import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import MovieGrid from './components/MovieGrid';
import MovieDetail from './components/MovieDetail';
import { searchMovies } from './api/yts';

export default function App() {
  const [movies, setMovies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  // Load popular movies on app open
  useEffect(() => {
    loadPopularMovies();
  }, []);

  const loadPopularMovies = async () => {
    setLoading(true);
    setError('');
    try {
      const results = await searchMovies('', { sortBy: 'like_count', limit: 20 });
      setMovies(results);
      if (results.length === 0) setError('No movies found. Try searching.');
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
      if (results.length === 0) setError('No movies found. Try another title.');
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
        <p className="subtitle">Search • Select quality • Download magnet or .torrent</p>
        <SearchBar onSearch={handleSearch} onClear={handleClear} initial={query} />
      </header>

      <main className="app-main">
        {loading && <div className="status">⏳ Loading movies...</div>}
        {error && <div className="status error">⚠️ {error}</div>}

        {!selected && !loading && <MovieGrid movies={movies} onSelect={setSelected} />}

        {selected && (
          <MovieDetail
            movie={selected}
            onBack={() => setSelected(null)}
          />
        )}
      </main>

      <footer className="app-footer">
        <p>
          Data from <a href="https://yts.mx" target="_blank" rel="noreferrer">YTS.mx</a>.
          Respect copyright laws in your country.
        </p>
      </footer>
    </div>
  );
}