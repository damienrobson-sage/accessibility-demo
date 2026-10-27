import { useCallback, useSyncExternalStore } from "react";

type Updater<T> = T | ((prev: T) => T);

const cache = new Map<string, unknown>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function read<T>(key: string, initialValue: T): T {
  if (!cache.has(key)) {
    let value = initialValue;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        value = JSON.parse(saved);
      } catch (e) {
        console.error(`Failed to parse ${key} from localStorage`, e);
      }
    }
    cache.set(key, value);
  }
  return cache.get(key) as T;
}

/**
 * localStorage-backed state shared between every component using the same key,
 * so e.g. a note added in one tab immediately shows in the activity history.
 */
export function usePersistentState<T>(key: string, initialValue: T) {
  const value = useSyncExternalStore(subscribe, () =>
    read(key, initialValue),
  );

  const setValue = useCallback(
    (update: Updater<T>) => {
      const prev = read(key, initialValue);
      const next =
        typeof update === "function"
          ? (update as (prev: T) => T)(prev)
          : update;
      cache.set(key, next);
      localStorage.setItem(key, JSON.stringify(next));
      listeners.forEach((listener) => listener());
    },
    [key, initialValue],
  );

  return [value, setValue] as const;
}

export const nextId = (items: { id: number }[]) =>
  items.length ? Math.max(...items.map((item) => item.id)) + 1 : 1;

export const todayIso = () => new Date().toISOString().split("T")[0];

export const addDays = (isoDate: string, days: number) => {
  const date = new Date(isoDate);
  date.setDate(date.getDate() + days);
  return date.toISOString().split("T")[0];
};
