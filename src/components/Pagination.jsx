export default function Pagination({
  page,
  totalPages,
  loading,
  onPrev,
  onNext,
}) {
  const canPrev = page > 1 && !loading;
  const canNext = totalPages > 0 && page < totalPages && !loading;

  return (
    <nav className="pagination" aria-label="Pagination">
      <button className="page-btn" onClick={onPrev} disabled={!canPrev}>
        ← Prev
      </button>

      <span className="page-info">
        Page <strong>{page}</strong>
        {totalPages > 0 ? <> of <strong>{totalPages}</strong></> : null}
      </span>

      <button className="page-btn" onClick={onNext} disabled={!canNext}>
        Next →
      </button>
    </nav>
  );
}