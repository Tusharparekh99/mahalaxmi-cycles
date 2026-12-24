import React from 'react';

export default function Pagination({ totalItems, pageSize = 8, currentPage = 1, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(1, currentPage || 1), totalPages);
  if (totalItems === 0) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (totalPages > 7 && p > 2 && p < totalPages - 1 && Math.abs(p - page) > 1) {
      if (p === 3 || p === totalPages - 2) pages.push(`ellipsis-${p}`);
      continue;
    }
    pages.push(p);
  }

  return (
    <div className="pagination-bar no-print">
      <span className="muted" style={{ fontSize: '12.5px' }}>
        Showing {start}–{end} of {totalItems}
      </span>
      <div className="pagination-pages">
        <button type="button" className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onPageChange(Math.max(1, page - 1))}>
          ‹ Prev
        </button>
        {pages.map((p) => (
          typeof p === 'string'
            ? <span key={p} className="muted" style={{ padding: '0 4px' }}>…</span>
            : (
              <button
                key={p}
                type="button"
                className={`btn btn-sm ${p === page ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => onPageChange(p)}
              >
                {p}
              </button>
            )
        ))}
        <button type="button" className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => onPageChange(Math.min(totalPages, page + 1))}>
          Next ›
        </button>
      </div>
    </div>
  );
}
