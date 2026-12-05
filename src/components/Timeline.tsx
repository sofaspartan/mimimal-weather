import { useEffect, useLayoutEffect, useRef } from 'react';
import type { HourlyPoint } from '../types';
import { buildTimelineGradient, temperatureColor } from '../utils/colors';
import { conditionLabel } from '../utils/wmo';
import { hapticTick } from '../utils/haptics';
import { TransitionArrow, WeatherIcon } from './WeatherIcon';

interface TimelineProps {
  hours: HourlyPoint[];
  timezone: string;
  nowIndex: number;
  activeIndex: number;
  onActiveChange: (index: number) => void;
}

function formatHour(date: Date, timezone: string): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: timezone,
  });
}

function nearestCenteredIndex(scroller: HTMLElement): number {
  const slots = scroller.querySelectorAll<HTMLElement>('.hour-slot');
  if (slots.length === 0) return 0;

  const rootRect = scroller.getBoundingClientRect();
  const centerY = rootRect.top + rootRect.height / 2;
  let best = 0;
  let bestDist = Infinity;

  slots.forEach((slot, index) => {
    const rect = slot.getBoundingClientRect();
    const slotCenter = rect.top + rect.height / 2;
    const dist = Math.abs(slotCenter - centerY);
    if (dist < bestDist) {
      bestDist = dist;
      best = index;
    }
  });

  return best;
}

export function Timeline({
  hours,
  timezone,
  nowIndex,
  activeIndex,
  onActiveChange,
}: TimelineProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const didInitialScroll = useRef(false);
  const lastIndexRef = useRef(activeIndex);
  const ignoreScrollRef = useRef(false);
  const onActiveChangeRef = useRef(onActiveChange);
  onActiveChangeRef.current = onActiveChange;

  const temps = hours.map((h) => h.temperature);
  const gradient = buildTimelineGradient(temps);

  useEffect(() => {
    didInitialScroll.current = false;
  }, [hours]);

  useLayoutEffect(() => {
    const el = scrollerRef.current;
    if (!el || hours.length === 0 || didInitialScroll.current) return;
    const target = el.querySelector<HTMLElement>(`#hour-${nowIndex}`);
    ignoreScrollRef.current = true;
    if (target) {
      target.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
    didInitialScroll.current = true;
    lastIndexRef.current = nowIndex;
    onActiveChangeRef.current(nowIndex);
    requestAnimationFrame(() => {
      ignoreScrollRef.current = false;
    });
  }, [hours, nowIndex]);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    let frame = 0;
    const syncActive = () => {
      if (ignoreScrollRef.current) return;
      const index = nearestCenteredIndex(el);
      if (index !== lastIndexRef.current) {
        lastIndexRef.current = index;
        onActiveChangeRef.current(index);
        hapticTick(6);
      }
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(syncActive);
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', onScroll);
    };
  }, [hours.length]);

  return (
    <div
      className="timeline-scroller"
      ref={scrollerRef}
      role="listbox"
      aria-label="Hourly weather timeline"
      aria-activedescendant={hours[activeIndex] ? `hour-${activeIndex}` : undefined}
      tabIndex={0}
    >
      <div className="timeline-spacer" aria-hidden />
      <div
        className="timeline-track"
        style={{ ['--timeline-gradient' as string]: gradient }}
      >
        <div className="timeline-rail" aria-hidden />
        {hours.map((hour, index) => {
          const active = index === activeIndex;
          const isNow = index === nowIndex;
          const next = hours[index + 1];
          const showArrow =
            next &&
            (hour.condition !== next.condition ||
              Math.abs(hour.temperature - next.temperature) >= 3);
          const label = formatHour(hour.time, timezone);

          return (
            <div
              key={hour.time.toISOString()}
              id={`hour-${index}`}
              className={`hour-slot${active ? ' is-active' : ''}${isNow ? ' is-now' : ''}`}
              role="option"
              aria-selected={active}
              aria-label={`${isNow ? 'Now, ' : ''}${label}, ${Math.round(hour.temperature)} degrees, ${conditionLabel(hour.condition)}`}
              style={{ ['--accent' as string]: temperatureColor(hour.temperature) }}
            >
              <div className="hour-meta">
                <span className="hour-tick" aria-hidden />
                <span className="hour-time">
                  {isNow && active ? 'Now' : label}
                </span>
              </div>
              <div className="hour-main">
                <div className={`hour-visual${active ? ' reveal' : ''}`}>
                  <WeatherIcon
                    condition={hour.condition}
                    isDay={hour.isDay}
                    size={active ? 128 : 56}
                    className="hour-icon"
                  />
                  <div className="hour-temp-block">
                    <span className="hour-temp">
                      {Math.round(hour.temperature)}°
                    </span>
                    {active && (
                      <span className="hour-condition">
                        {conditionLabel(hour.condition)}
                      </span>
                    )}
                  </div>
                </div>
                {showArrow && (
                  <div className="hour-arrow" aria-hidden>
                    <TransitionArrow size={active ? 32 : 22} />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="timeline-spacer" aria-hidden />
    </div>
  );
}
