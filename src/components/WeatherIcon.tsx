import type { ReactNode } from 'react';
import type { WeatherCondition } from '../types';

interface WeatherIconProps {
  condition: WeatherCondition;
  isDay?: boolean;
  size?: number;
  className?: string;
  decorative?: boolean;
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.25,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function Sun({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <circle cx="32" cy="32" r="10" {...stroke} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 32 + Math.cos(rad) * 16;
        const y1 = 32 + Math.sin(rad) * 16;
        const x2 = 32 + Math.cos(rad) * 22;
        const y2 = 32 + Math.sin(rad) * 22;
        return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} {...stroke} />;
      })}
    </svg>
  );
}

function Moon({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path
        d="M40 12a18 18 0 1 0 12 30 16 16 0 1 1-12-30z"
        {...stroke}
      />
    </svg>
  );
}

function Cloud({ size, offsetY = 0 }: { size: number; offsetY?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <g transform={`translate(0 ${offsetY})`}>
        <path
          d="M20 40h24a10 10 0 0 0 1-20 14 14 0 0 0-27-3A9 9 0 0 0 20 40z"
          {...stroke}
        />
      </g>
    </svg>
  );
}

function PartlyCloudy({ size, isDay }: { size: number; isDay: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      {isDay ? (
        <>
          <circle cx="40" cy="22" r="7" {...stroke} />
          {[210, 240, 270, 300, 330].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const x1 = 40 + Math.cos(rad) * 11;
            const y1 = 22 + Math.sin(rad) * 11;
            const x2 = 40 + Math.cos(rad) * 16;
            const y2 = 22 + Math.sin(rad) * 16;
            return <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} {...stroke} />;
          })}
        </>
      ) : (
        <path d="M46 14a10 10 0 1 0 6 17 9 9 0 1 1-6-17z" {...stroke} />
      )}
      <path
        d="M18 44h26a9 9 0 0 0 1-18 13 13 0 0 0-25-3A8 8 0 0 0 18 44z"
        {...stroke}
      />
    </svg>
  );
}

function Rain({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path
        d="M20 30h24a10 10 0 0 0 1-20 14 14 0 0 0-27-3A9 9 0 0 0 20 30z"
        {...stroke}
      />
      <line x1="24" y1="38" x2="20" y2="48" {...stroke} />
      <line x1="34" y1="38" x2="30" y2="48" {...stroke} />
      <line x1="44" y1="38" x2="40" y2="48" {...stroke} />
    </svg>
  );
}

function Drizzle({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path
        d="M20 30h24a10 10 0 0 0 1-20 14 14 0 0 0-27-3A9 9 0 0 0 20 30z"
        {...stroke}
      />
      <line x1="26" y1="38" x2="24" y2="44" {...stroke} />
      <line x1="34" y1="40" x2="32" y2="46" {...stroke} />
      <line x1="42" y1="38" x2="40" y2="44" {...stroke} />
    </svg>
  );
}

function Snow({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path
        d="M20 28h24a10 10 0 0 0 1-20 14 14 0 0 0-27-3A9 9 0 0 0 20 28z"
        {...stroke}
      />
      {[26, 34, 42].map((x) => (
        <g key={x}>
          <line x1={x} y1="36" x2={x} y2="48" {...stroke} />
          <line x1={x - 4} y1="40" x2={x + 4} y2="44" {...stroke} />
          <line x1={x - 4} y1="44" x2={x + 4} y2="40" {...stroke} />
        </g>
      ))}
    </svg>
  );
}

function Fog({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <line x1="14" y1="24" x2="50" y2="24" {...stroke} />
      <line x1="18" y1="32" x2="46" y2="32" {...stroke} />
      <line x1="14" y1="40" x2="50" y2="40" {...stroke} />
      <line x1="20" y1="48" x2="44" y2="48" {...stroke} />
    </svg>
  );
}

function Thunderstorm({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
      <path
        d="M20 28h24a10 10 0 0 0 1-20 14 14 0 0 0-27-3A9 9 0 0 0 20 28z"
        {...stroke}
      />
      <path d="M34 32l-8 12h8l-4 12 12-16h-8l6-8z" {...stroke} />
    </svg>
  );
}

export function WeatherIcon({
  condition,
  isDay = true,
  size = 120,
  className,
  decorative = true,
}: WeatherIconProps) {
  let icon: ReactNode;
  switch (condition) {
    case 'clear':
      icon = isDay ? <Sun size={size} /> : <Moon size={size} />;
      break;
    case 'partly-cloudy':
      icon = <PartlyCloudy size={size} isDay={isDay} />;
      break;
    case 'cloudy':
      icon = <Cloud size={size} />;
      break;
    case 'fog':
      icon = <Fog size={size} />;
      break;
    case 'drizzle':
      icon = <Drizzle size={size} />;
      break;
    case 'rain':
      icon = <Rain size={size} />;
      break;
    case 'snow':
      icon = <Snow size={size} />;
      break;
    case 'thunderstorm':
      icon = <Thunderstorm size={size} />;
      break;
  }

  return (
    <span
      className={className}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
    >
      {icon}
    </span>
  );
}

export function TransitionArrow({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      aria-hidden
      className="transition-arrow"
    >
      <path
        d="M14 6v14M8 16l6 6 6-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
