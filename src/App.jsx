import { useState } from 'react';
import SearchBar from './components/SearchBar';
import MovieGrid from './components/MovieGrid';
import MovieDetail from './components/MovieDetail';
import { searchMovies } from './api/yts';

export default function App() {
  const [movies, setMovies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  const handleSearch = async (term) => {
    setQuery(term);
    setSelected(null);
    setError('');
    if (!term.trim()) {
      setMovies([]);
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

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎬 Movie Torrent Finder</h1>
        <p className="subtitle">Search • Select quality • Download magnet or .torrent</p>
        <SearchBar onSearch={handleSearch} initial={query} />
      </header>

      <main className="app-main">
        {loading && <div className="status">⏳ Searching...</div>}
        {error && <div className="status error">⚠️ {error}</div>}

        {!selected && !loading && <MovieGrid movies={movies} onSelect={setSelected} />}

        {selected && (
          <MovieDetail
            movie={selected}
            onBack={() => setSelected(null)}
          />
        )}

        {!selected && !loading && !error && movies.length === 0 && (
          <div className="empty">
            🔍 Type a movie title above to start searching
          </div>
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