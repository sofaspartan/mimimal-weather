let lastPulse = 0;

/** Light haptic pulse when Vibration API is available. */
export function hapticTick(pattern: number | number[] = 8): void {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  const now = performance.now();
  if (now - lastPulse < 40) return;
  lastPulse = now;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Unsupported or blocked — silent no-op.
  }
}

export function hapticSelect(): void {
  hapticTick([12, 30, 8]);
}
