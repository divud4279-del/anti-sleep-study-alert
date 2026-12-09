/** Pure helpers shared by the app and its unit tests. */
export function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

export function getProgress(elapsedSeconds, totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return 0;
  const elapsed = Math.max(0, Number(elapsedSeconds) || 0);
  return Math.min(100, Math.max(0, (elapsed / totalSeconds) * 100));
}

export function clampSeconds(value, fallback = 0) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.floor(parsed)) : fallback;
}
