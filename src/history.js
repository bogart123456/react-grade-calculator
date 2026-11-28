const STORAGE_KEY = 'grade-history';

export const MAX_ENTRIES = 5;

export function readHistory(storage = window.localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveResult(entry, storage = window.localStorage) {
  const entries = [entry, ...readHistory(storage)].slice(0, MAX_ENTRIES);
  storage.setItem(STORAGE_KEY, JSON.stringify(entries));
  return entries;
}

export function clearHistory(storage = window.localStorage) {
  storage.removeItem(STORAGE_KEY);
  return [];
}
