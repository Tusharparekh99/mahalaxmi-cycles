import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function CustomSelect({ value, options, onChange, style }) {
  const [open, setOpen] = useState(false);
  const [menuStyle, setMenuStyle] = useState({});
  const wrapRef = useRef(null);
  const menuRef = useRef(null);

  const selectedOpt = options.find((o) => String(o.value) === String(value)) || options[0] || { value: '', label: 'Select' };

  const computePos = () => {
    const trigger = wrapRef.current?.querySelector('.mlc-select-trigger');
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 140), window.innerWidth - 16);
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 180 && spaceAbove > spaceBelow;
    if (openUp) {
      setMenuStyle({
        left: `${left}px`,
        width: `${width}px`,
        top: 'auto',
        bottom: `${window.innerHeight - rect.top + 6}px`,
        maxHeight: `${Math.min(280, Math.max(120, spaceAbove))}px`,
        transformOrigin: 'bottom center'
      });
    } else {
      setMenuStyle({
        left: `${left}px`,
        width: `${width}px`,
        bottom: 'auto',
        top: `${rect.bottom + 6}px`,
        maxHeight: `${Math.min(280, Math.max(120, spaceBelow))}px`,
        transformOrigin: 'top center'
      });
    }
  };

  useEffect(() => {
    if (!open) return;
    computePos();
    const onDocClick = (e) => {
      if (wrapRef.current?.contains(e.target) || menuRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      const opts = Array.from(menuRef.current?.querySelectorAll('.mlc-select-option') || []);
      if (!opts.length) return;
      const idx = opts.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        opts[Math.min(opts.length - 1, idx < 0 ? 0 : idx + 1)].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        opts[Math.max(0, idx <= 0 ? 0 : idx - 1)].focus();
      }
    };
    const onScrollOrResize = (ev) => {
      if (ev?.target?.classList?.contains('mlc-select-menu')) return;
      computePos();
    };
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScrollOrResize, { capture: true, passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScrollOrResize, { capture: true });
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [open]);

  return (
    <div ref={wrapRef} className={`mlc-select ${open ? 'is-open' : ''}`} style={style}>
      <button
        type="button"
        className="mlc-select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={(e) => { e.stopPropagation(); setOpen((prev) => !prev); }}
      >
        <span className="mlc-select-label">{selectedOpt.label}</span>
        <svg className="mlc-select-chevron" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 7.5L10 12.5L15 7.5" />
        </svg>
      </button>
      {open && createPortal(
        <div ref={menuRef} className="mlc-select-menu is-open" role="listbox" style={menuStyle}>
          {options.map((o) => {
            const isSel = String(o.value) === String(selectedOpt.value);
            return (
              <button
                key={String(o.value)}
                type="button"
                className={`mlc-select-option ${isSel ? 'is-selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setOpen(false);
                  onChange && onChange(o.value);
                }}
              >
                <span>{o.label}</span>
                {isSel && <span>✓</span>}
              </button>
            );
          })}
        </div>,
        document.body
      )}
    </div>
  );
}
