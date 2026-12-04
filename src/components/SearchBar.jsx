import { useState, useEffect } from 'react';

export default function SearchBar({ onSearch, initial = '' }) {
  const [value, setValue] = useState(initial);

  useEffect(() => setValue(initial), [initial]);

  const submit = (e) => {
    e.preventDefault();
    onSearch(value);
  };

  return (
    <form className="search-bar" onSubmit={submit}>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="e.g. Inception, The Matrix, Dune..."
        autoFocus
      />
      <button type="submit">🔍 Search</button>
      {value && (
        <button type="button" className="clear" onClick={() => { setValue(''); onSearch(''); }}>
          ✕
        </button>
      )}
    </form>
  );
}