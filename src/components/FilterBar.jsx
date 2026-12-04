import { GENRES } from '../data/genres';

export default function FilterBar({ value, onChange, disabled }) {
  return (
    <div className="filter-bar">
      <label htmlFor="genre-select">🎭 Genre:</label>
      <select
        id="genre-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        title={disabled ? 'Genre filter is unavailable while searching' : 'Filter by genre'}
      >
        <option value="">🎬 All Genres</option>
        {GENRES.map((g) => (
          <option key={g.id} value={g.id}>
            {g.name}
          </option>
        ))}
      </select>
      {disabled && <span className="filter-hint">disabled during search</span>}
    </div>
  );
}