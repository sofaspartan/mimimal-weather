import type { GeocodeResult, HourlyPoint, Location } from '../types';
import { conditionFromCode } from '../utils/wmo';

const GEOCODE_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

export const DEFAULT_LOCATION: Location = {
  id: '2643743',
  name: 'London',
  admin1: 'England',
  country: 'United Kingdom',
  latitude: 51.5085,
  longitude: -0.1257,
};

interface GeocodeResponse {
  results?: Array<{
    id: number;
    name: string;
    admin1?: string;
    country: string;
    latitude: number;
    longitude: number;
  }>;
}

interface ForecastResponse {
  timezone: string;
  utc_offset_seconds: number;
  hourly: {
    time: number[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: (number | null)[];
    relative_humidity_2m: number[];
    is_day: number[];
  };
}

export interface ForecastBundle {
  hours: HourlyPoint[];
  timezone: string;
}

export async function searchLocations(query: string): Promise<GeocodeResult[]> {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  const url = new URL(GEOCODE_URL);
  url.searchParams.set('name', trimmed);
  url.searchParams.set('count', '6');
  url.searchParams.set('language', 'en');
  url.searchParams.set('format', 'json');

  const res = await fetch(url);
  if (!res.ok) throw new Error('Location search failed');
  const data = (await res.json()) as GeocodeResponse;
  return (data.results ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    admin1: r.admin1,
    country: r.country,
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export async function fetchHourlyForecast(
  latitude: number,
  longitude: number,
): Promise<ForecastBundle> {
  const url = new URL(FORECAST_URL);
  url.searchParams.set('latitude', String(latitude));
  url.searchParams.set('longitude', String(longitude));
  url.searchParams.set(
    'hourly',
    'temperature_2m,weather_code,precipitation_probability,relative_humidity_2m,is_day',
  );
  url.searchParams.set('timezone', 'auto');
  url.searchParams.set('timeformat', 'unixtime');
  url.searchParams.set('past_days', '1');
  url.searchParams.set('forecast_days', '2');

  const res = await fetch(url);
  if (!res.ok) throw new Error('Forecast request failed');
  const data = (await res.json()) as ForecastResponse;
  const { hourly } = data;

  const hours = hourly.time.map((unix, i) => {
    const weatherCode = hourly.weather_code[i] ?? 0;
    return {
      time: new Date(unix * 1000),
      temperature: hourly.temperature_2m[i] ?? 0,
      weatherCode,
      condition: conditionFromCode(weatherCode),
      precipitationProbability: hourly.precipitation_probability[i] ?? 0,
      humidity: hourly.relative_humidity_2m[i] ?? 0,
      isDay: (hourly.is_day[i] ?? 1) === 1,
    };
  });

  return { hours, timezone: data.timezone };
}

export function locationFromGeocode(result: GeocodeResult): Location {
  return {
    id: String(result.id),
    name: result.name,
    admin1: result.admin1,
    country: result.country,
    latitude: result.latitude,
    longitude: result.longitude,
  };
}
