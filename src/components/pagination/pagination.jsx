import styles from './pagination.module.css'

// Danh sách số trang rút gọn: 1 … 4 5 [6] 7 8 … 20
function pageList(current, total)
{
  const pages = new Set([1, total, current - 2, current - 1, current, current + 1, current + 2]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((p, i) =>
  {
    if (i > 0 && p - sorted[i - 1] > 1) result.push(`gap-${p}`);
    result.push(p);
  });
  return result;
}

export default function Pagination({ currentPage, totalPages, onChange })
{
  if (!totalPages || totalPages < 2) return null;
  const go = (page) =>
  {
    if (page >= 1 && page <= totalPages && page !== currentPage) onChange(page);
  };
  return (
    <nav className={styles.pagination} aria-label="Chuyển trang">
      <button type="button" onClick={() => go(currentPage - 1)} disabled={currentPage <= 1}>‹ Trang trước</button>
      <div className={styles.pages}>
        {pageList(currentPage, totalPages).map((p) =>
          typeof p === 'string'
            ? <span key={p} className={styles.gap}>…</span>
            : <button
              type="button"
              key={p}
              className={p === currentPage ? styles.active : ''}
              aria-current={p === currentPage ? 'page' : undefined}
              onClick={() => go(p)}
            >{p}</button>
        )}
      </div>
      <button type="button" onClick={() => go(currentPage + 1)} disabled={currentPage >= totalPages}>Trang sau ›</button>
    </nav>
  );
}
