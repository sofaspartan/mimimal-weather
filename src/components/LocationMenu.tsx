import { useEffect, useId, useRef, useState } from 'react';
import { locationFromGeocode, searchLocations } from '../api/weather';
import type { Location } from '../types';
import { hapticSelect } from '../utils/haptics';

interface LocationMenuProps {
  open: boolean;
  onClose: () => void;
  locations: Location[];
  activeId: string;
  onSelect: (id: string) => void;
  onAdd: (location: Location) => void;
  onRemove: (id: string) => void;
  onUseGeolocation: () => void;
}

export function LocationMenu({
  open,
  onClose,
  locations,
  activeId,
  onSelect,
  onAdd,
  onRemove,
  onUseGeolocation,
}: LocationMenuProps) {
  const titleId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Location[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setResults([]);
      setSearchError(null);
      const t = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    setSearchError(null);
    const handle = window.setTimeout(() => {
      searchLocations(query)
        .then((hits) => {
          if (cancelled) return;
          setResults(hits.map(locationFromGeocode));
          setSearching(false);
        })
        .catch(() => {
          if (cancelled) return;
          setSearchError('Search unavailable');
          setSearching(false);
        });
    }, 280);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [query]);

  if (!open) return null;

  return (
    <div className="menu-overlay" role="presentation" onClick={onClose}>
      <aside
        className="menu-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="menu-header">
          <h2 id={titleId}>Locations</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close menu">
            <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
              <path
                d="M6 6l12 12M18 6L6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <label className="search-field">
          <span className="sr-only">Search cities</span>
          <input
            ref={inputRef}
            type="search"
            placeholder="Add a city…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoComplete="off"
            enterKeyHint="search"
          />
        </label>

        <button
          type="button"
          className="geo-btn"
          onClick={() => {
            hapticSelect();
            onUseGeolocation();
          }}
        >
          Use current location
        </button>

        {searching && <p className="menu-status">Searching…</p>}
        {searchError && <p className="menu-status error">{searchError}</p>}

        {results.length > 0 && (
          <ul className="result-list" aria-label="Search results">
            {results.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => {
                    hapticSelect();
                    onAdd(r);
                    onClose();
                  }}
                >
                  <span className="result-name">{r.name}</span>
                  <span className="result-meta">
                    {[r.admin1, r.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <h3 className="menu-section-label">Saved</h3>
        <ul className="saved-list" aria-label="Saved locations">
          {locations.map((loc) => {
            const selected = loc.id === activeId;
            return (
              <li key={loc.id} className={selected ? 'is-active' : undefined}>
                <button
                  type="button"
                  className="saved-select"
                  aria-current={selected ? 'true' : undefined}
                  onClick={() => {
                    hapticSelect();
                    onSelect(loc.id);
                    onClose();
                  }}
                >
                  <span className="result-name">{loc.name}</span>
                  <span className="result-meta">
                    {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                  </span>
                </button>
                {locations.length > 1 && (
                  <button
                    type="button"
                    className="remove-btn"
                    aria-label={`Remove ${loc.name}`}
                    onClick={() => {
                      hapticSelect();
                      onRemove(loc.id);
                    }}
                  >
                    Remove
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}
