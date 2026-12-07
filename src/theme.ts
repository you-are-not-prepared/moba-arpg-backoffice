import { useSyncExternalStore } from 'react';

// The theme the user picked. "system" follows the operating system's setting.
export type ThemeChoice = 'system' | 'light' | 'dark';

// index.html reads the same key before the first paint, so keep the two in step.
const THEME_KEY = 'moba.backoffice.theme';
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function readChoice(): ThemeChoice {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* storage blocked: follow the system */ }
  return 'system';
}

// One choice for the whole app, so every page (the login page too) follows it.
let current: ThemeChoice = readChoice();
const listeners = new Set<() => void>();

function apply() {
  const dark = current === 'dark' || (current === 'system' && darkQuery.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
}

export function setTheme(choice: ThemeChoice) {
  try {
    if (choice === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch { /* storage blocked: the choice lasts until reload */ }
  current = choice;
  apply();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// Runs once when the app loads (main.tsx imports this module): apply the choice,
// and follow the operating system's setting while the choice is "system".
apply();
darkQuery.addEventListener('change', () => {
  if (current === 'system') apply();
});

// The current choice and a setter, for the theme switch.
export function useTheme(): [ThemeChoice, (choice: ThemeChoice) => void] {
  const choice = useSyncExternalStore(subscribe, () => current);
  return [choice, setTheme];
}
