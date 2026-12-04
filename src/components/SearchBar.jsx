import { useState, useEffect } from 'react';

export default function SearchBar({ onSearch, onClear, initial = '' }) {
  const [value, setValue] = useState(initial);

  useEffect(() => setValue(initial), [initial]);

  const submit = (e) => {
    e.preventDefault();
    onSearch(value);
  };

  const handleClear = () => {
    setValue('');
    if (onClear) onClear();
  };

  return (
    <form className="search-bar" onSubmit={submit}>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="e.g. Inception, The Matrix, Dune... (or leave empty for popular)"
        autoFocus
      />
      <button type="submit">🔍 Search</button>
      {value && (
        <button type="button" className="clear" onClick={handleClear} title="Clear search">
          ✕
        </button>
      )}
    </form>
  );
}