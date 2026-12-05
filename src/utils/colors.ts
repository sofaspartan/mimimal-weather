import type { WeatherCondition } from '../types';

/** Map Celsius temperature to a timeline accent color. */
export function temperatureColor(tempC: number): string {
  if (tempC <= -10) return '#8ec5ff';
  if (tempC <= 0) return '#7ec8e3';
  if (tempC <= 8) return '#6fd0c0';
  if (tempC <= 14) return '#7dd3a0';
  if (tempC <= 20) return '#c5d96a';
  if (tempC <= 26) return '#e8d45a';
  if (tempC <= 32) return '#f0a85a';
  return '#f0785a';
}

/** Soft atmosphere tint based on condition + time of day. */
export function atmosphereGradient(
  condition: WeatherCondition,
  isDay: boolean,
  tempC: number,
): string {
  const accent = temperatureColor(tempC);
  const base = isDay ? '#0c1a30' : '#070e1a';
  const mid = isDay ? '#122848' : '#0b1628';

  const overlays: Record<WeatherCondition, string> = {
    clear: isDay
      ? `radial-gradient(ellipse 90% 60% at 70% 20%, ${accent}33 0%, transparent 55%)`
      : `radial-gradient(ellipse 70% 50% at 75% 15%, #3a508022 0%, transparent 50%)`,
    'partly-cloudy': `radial-gradient(ellipse 80% 55% at 65% 25%, ${accent}22 0%, transparent 55%)`,
    cloudy: `radial-gradient(ellipse 100% 70% at 50% 0%, #2a3a5528 0%, transparent 60%)`,
    fog: `radial-gradient(ellipse 100% 80% at 50% 40%, #6a7a8a18 0%, transparent 65%)`,
    drizzle: `radial-gradient(ellipse 90% 60% at 40% 30%, #4a90a820 0%, transparent 55%)`,
    rain: `radial-gradient(ellipse 90% 65% at 35% 25%, #3a709822 0%, transparent 55%)`,
    snow: `radial-gradient(ellipse 90% 60% at 50% 20%, #a8c8e820 0%, transparent 55%)`,
    thunderstorm: `radial-gradient(ellipse 80% 55% at 55% 20%, #5a4a8025 0%, transparent 50%)`,
  };

  return `
    ${overlays[condition]},
    linear-gradient(165deg, ${mid} 0%, ${base} 45%, #050a14 100%)
  `;
}

export function buildTimelineGradient(temps: number[]): string {
  if (temps.length === 0) return 'linear-gradient(#7dd3c0, #7dd3c0)';
  const stops = temps
    .map((t, i) => {
      const pct = temps.length === 1 ? 0 : (i / (temps.length - 1)) * 100;
      return `${temperatureColor(t)} ${pct}%`;
    })
    .join(', ');
  return `linear-gradient(to bottom, ${stops})`;
}
