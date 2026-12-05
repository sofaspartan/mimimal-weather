import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_LOCATION } from '../api/weather';
import type { Location } from '../types';

const STORAGE_KEY = 'meridian.locations';
const ACTIVE_KEY = 'meridian.activeLocationId';

function readLocations(): Location[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [DEFAULT_LOCATION];
    const parsed = JSON.parse(raw) as Location[];
    return parsed.length > 0 ? parsed : [DEFAULT_LOCATION];
  } catch {
    return [DEFAULT_LOCATION];
  }
}

function readActiveId(locations: Location[]): string {
  try {
    const id = localStorage.getItem(ACTIVE_KEY);
    if (id && locations.some((l) => l.id === id)) return id;
  } catch {
    // ignore
  }
  return locations[0]?.id ?? DEFAULT_LOCATION.id;
}

export function useLocations() {
  const [locations, setLocations] = useState<Location[]>(() => readLocations());
  const [activeId, setActiveId] = useState<string>(() =>
    readActiveId(readLocations()),
  );
  const [geoTried, setGeoTried] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(locations));
  }, [locations]);

  useEffect(() => {
    localStorage.setItem(ACTIVE_KEY, activeId);
  }, [activeId]);

  const activeLocation =
    locations.find((l) => l.id === activeId) ?? locations[0] ?? DEFAULT_LOCATION;

  const addLocation = useCallback((location: Location) => {
    setLocations((prev) => {
      if (prev.some((l) => l.id === location.id)) return prev;
      return [...prev, location];
    });
    setActiveId(location.id);
  }, []);

  const removeLocation = useCallback((id: string) => {
    setLocations((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((l) => l.id !== id);
      setActiveId((current) =>
        current === id ? (next[0]?.id ?? DEFAULT_LOCATION.id) : current,
      );
      return next;
    });
  }, []);

  const selectLocation = useCallback((id: string) => {
    setActiveId(id);
  }, []);

  const tryGeolocation = useCallback(() => {
    if (geoTried || !navigator.geolocation) return;
    setGeoTried(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const location: Location = {
          id: `geo-${pos.coords.latitude.toFixed(3)}-${pos.coords.longitude.toFixed(3)}`,
          name: 'Near you',
          country: 'Current location',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        };
        setLocations((prev) => {
          if (prev.some((l) => l.id === location.id)) return prev;
          // Prefer geo as first if only default London exists and unused
          return [location, ...prev.filter((l) => l.id !== DEFAULT_LOCATION.id), DEFAULT_LOCATION];
        });
        setActiveId(location.id);
      },
      () => {
        // Permission denied or unavailable — keep London default.
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600_000 },
    );
  }, [geoTried]);

  return {
    locations,
    activeLocation,
    addLocation,
    removeLocation,
    selectLocation,
    tryGeolocation,
  };
}
