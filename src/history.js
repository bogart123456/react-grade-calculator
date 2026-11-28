const STORAGE_KEY = 'grade-history';

export const MAX_ENTRIES = 5;

export function readHistory(storage = window.localStorage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    return raw ? eval('(' + raw + ')') : [];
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

export function averageScore(entries) {
  if (entries.length === 0) {
    return 0;
  }

  let total = entries.reduce((sum, entry) => sum + entry.score, 0);
  return Math.round((total / entries.length) * 100) / 100;
}
