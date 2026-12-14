import { useSyncExternalStore } from 'react';

const system = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set();
const key = 'linklyTheme';

function readPreference() {
  try {
    const value = localStorage.getItem(key);
    if (value === 'light' || value === 'dark') return value;
  } catch { /* Browser storage is optional. */ }
  return 'system';
}

let preference = readPreference();

function applyTheme() {
  const effective = preference === 'system' ? (system.matches ? 'dark' : 'light') : preference;
  document.documentElement.dataset.theme = effective;
  listeners.forEach(notify => notify());
}

function setTheme(value) {
  preference = value;
  try { localStorage.setItem(key, value); }
  catch { /* Keep the selection for this tab. */ }
  applyTheme();
}

function subscribe(notify) {
  listeners.add(notify);
  return () => listeners.delete(notify);
}

applyTheme();
system.addEventListener('change', applyTheme);
window.addEventListener('storage', event => {
  if (event.key === key || event.key === null) {
    preference = readPreference();
    applyTheme();
  }
});

export default function useTheme() {
  const selected = useSyncExternalStore(subscribe, () => preference);
  const effective = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme);
  return { selected, effective, setTheme };
}
