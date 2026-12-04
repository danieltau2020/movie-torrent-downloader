import { useState, useEffect } from 'react';
import SearchBar from './components/SearchBar';
import FilterBar from './components/FilterBar';
import Pagination from './components/Pagination';
import MovieGrid from './components/MovieGrid';
import MovieDetail from './components/MovieDetail';
import { browseMovies, searchMovies } from './api/movies';

// Random starting page (1–12) so the app never shows the same static list twice
const randomStartPage = () => 1 + Math.floor(Math.random() * 12);

export default function App() {
  const [movies, setMovies] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [query, setQuery] = useState('');
  const [genreId, setGenreId] = useState('');
  const [page, setPage] = useState(randomStartPage);
  const [totalPages, setTotalPages] = useState(0);

  // Single source of truth: whenever page / genre / query change, load data
  useEffect(() => {
    let cancelled = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    loadMovies();

    async function loadMovies() {
      setLoading(true);
      setError('');
      try {
        const isSearch = query.trim().length > 0;
        const result = isSearch
          ? await searchMovies(query.trim(), page)
          : await browseMovies({ genreId, page });

        if (cancelled) return;
        setMovies(result.movies);
        setTotalPages(result.totalPages);
        if (result.movies.length === 0) {
          setError(isSearch ? `No movies found for "${query}".` : 'No movies on this page.');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Something went wrong.');
          setMovies([]);
          setTotalPages(0);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    return () => { cancelled = true; };
  }, [page, genreId, query]);

  const handleSearch = (term) => {
    setSelected(null);
    setQuery(term);
    setPage(1); // reset pagination when a new search runs
  };

  const handleClear = () => {
    setSelected(null);
    setQuery('');
    setPage(1);
  };

  const handleGenreChange = (value) => {
    setSelected(null);
    setGenreId(value);
    setPage(1); // changing genre resets to page 1
  };

  const goPrev = () => setPage((p) => Math.max(1, p - 1));
  const goNext = () => setPage((p) => p + 1);

  return (
    <div className="app">
      <header className="app-header">
        <h1>🎬 Movie Torrent Finder</h1>
        <p className="subtitle">Browse by genre • Paginate • Find torrents • Download magnet or .torrent</p>
        <SearchBar onSearch={handleSearch} onClear={handleClear} initial={query} />
        <FilterBar value={genreId} onChange={handleGenreChange} disabled={query.trim().length > 0} />
      </header>

      <main className="app-main">
        {loading && <div className="status">⏳ Loading movies...</div>}
        {error && !loading && (
          <div className="status error">
            ⚠️ {error}
            <button className="retry-btn" onClick={() => setPage((p) => p)}>🔄 Retry</button>
          </div>
        )}

        {!selected && !loading && <MovieGrid movies={movies} onSelect={setSelected} />}

        {!selected && !loading && movies.length > 0 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            loading={loading}
            onPrev={goPrev}
            onNext={goNext}
          />
        )}

        {selected && <MovieDetail movie={selected} onBack={() => setSelected(null)} />}
      </main>

      <footer className="app-footer">
        <p>
          Movie data from <a href="https://www.themoviedb.org" target="_blank" rel="noreferrer">TMDB</a> •
          Torrents from <a href="https://yts.bz" target="_blank" rel="noreferrer">YTS.bz</a> (official).
          Respect copyright laws in your country.
        </p>
      </footer>
    </div>
  );
}