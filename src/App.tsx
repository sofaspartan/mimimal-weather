import { useCallback, useEffect, useState } from 'react';
import { LocationMenu } from './components/LocationMenu';
import { Timeline } from './components/Timeline';
import { useForecast } from './hooks/useForecast';
import { useLocations } from './hooks/useLocations';
import { atmosphereGradient, temperatureColor } from './utils/colors';
import './App.css';

export default function App() {
  const {
    locations,
    activeLocation,
    addLocation,
    removeLocation,
    selectLocation,
    tryGeolocation,
  } = useLocations();
  const { hours, timezone, loading, error, nowIndex } = useForecast(activeLocation);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    tryGeolocation();
  }, [tryGeolocation]);

  useEffect(() => {
    setActiveIndex(nowIndex);
  }, [nowIndex, activeLocation.id]);

  const onActiveChange = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const active = hours[activeIndex] ?? hours[nowIndex];
  const accent = active ? temperatureColor(active.temperature) : '#7dd3c0';
  const atmosphere = active
    ? atmosphereGradient(active.condition, active.isDay, active.temperature)
    : 'linear-gradient(165deg, #122848 0%, #0a1628 50%, #050a14 100%)';

  return (
    <div
      className="app"
      style={{
        background: atmosphere,
        ['--focus-accent' as string]: accent,
      }}
    >
      <header className="top-bar">
        <button
          type="button"
          className="icon-btn menu-trigger"
          aria-label="Open locations menu"
          aria-expanded={menuOpen}
          aria-controls="location-menu"
          onClick={() => setMenuOpen(true)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden>
            <path
              d="M5 7h14M5 12h14M5 17h10"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.35"
              strokeLinecap="round"
            />
          </svg>
        </button>

        <div className="brand-block">
          <p className="brand">Meridian</p>
          <h1 className="place">{activeLocation.name}</h1>
        </div>

        <div className="top-bar-spacer" aria-hidden />
      </header>

      <main className="stage" aria-live="polite">
        {loading && (
          <div className="state-panel" role="status">
            <div className="pulse-ring" aria-hidden />
            <p>Loading hours…</p>
          </div>
        )}

        {!loading && error && (
          <div className="state-panel" role="alert">
            <p>{error}</p>
            <p className="state-hint">Check your connection and try another city.</p>
          </div>
        )}

        {!loading && !error && hours.length > 0 && (
          <Timeline
            hours={hours}
            timezone={timezone}
            nowIndex={nowIndex}
            activeIndex={activeIndex}
            onActiveChange={onActiveChange}
          />
        )}
      </main>

      <div id="location-menu">
        <LocationMenu
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          locations={locations}
          activeId={activeLocation.id}
          onSelect={selectLocation}
          onAdd={addLocation}
          onRemove={removeLocation}
          onUseGeolocation={tryGeolocation}
        />
      </div>
    </div>
  );
}
