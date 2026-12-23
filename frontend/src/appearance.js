export const accents = ['mint', 'ocean', 'plum'];
export const defaultAppearance = { theme: 'light', accent: 'mint', backgroundMotion: true };
const storageKey = 'expense-tracker-appearance';

export function normalizeAppearance(value) {
  return {
    theme: value?.theme === 'dark' ? 'dark' : 'light',
    accent: accents.includes(value?.accent) ? value.accent : 'mint',
    backgroundMotion: typeof value?.backgroundMotion === 'boolean' ? value.backgroundMotion : true
  };
}

export function dayPeriod(hour) {
  if (hour >= 5 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function readAppearance() {
  try { return normalizeAppearance(JSON.parse(localStorage.getItem(storageKey))); }
  catch { return { ...defaultAppearance }; }
}

export function applyAppearance(appearance) {
  const root = document.documentElement;
  root.dataset.theme = appearance.theme;
  root.dataset.accent = appearance.accent;
  root.dataset.period = dayPeriod(new Date().getHours());
  root.dataset.backgroundMotion = appearance.backgroundMotion ? 'on' : 'off';
  root.style.colorScheme = appearance.theme;
}

export function saveAppearance(appearance) {
  try { localStorage.setItem(storageKey, JSON.stringify(appearance)); }
  catch { /* The current view still works if storage is unavailable. */ }
}

export function revealRadius(x, y, width, height) {
  return Math.hypot(Math.max(x, width - x), Math.max(y, height - y));
}
