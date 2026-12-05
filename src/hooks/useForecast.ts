import { useEffect, useState } from 'react';
import { fetchHourlyForecast } from '../api/weather';
import type { HourlyPoint, Location } from '../types';

interface ForecastState {
  hours: HourlyPoint[];
  timezone: string;
  loading: boolean;
  error: string | null;
  nowIndex: number;
}

function findNowIndex(hours: HourlyPoint[]): number {
  const now = Date.now();
  let best = 0;
  let bestDiff = Infinity;
  hours.forEach((h, i) => {
    const diff = Math.abs(h.time.getTime() - now);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  });
  return best;
}

export function useForecast(location: Location): ForecastState {
  const [hours, setHours] = useState<HourlyPoint[]>([]);
  const [timezone, setTimezone] = useState('UTC');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [nowIndex, setNowIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchHourlyForecast(location.latitude, location.longitude)
      .then((data) => {
        if (cancelled) return;
        setHours(data.hours);
        setTimezone(data.timezone);
        setNowIndex(findNowIndex(data.hours));
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load weather');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [location.latitude, location.longitude, location.id]);

  return { hours, timezone, loading, error, nowIndex };
}
