import { describe, expect, it } from 'vitest';
import { MAX_ENTRIES, averageScore, clearHistory, readHistory, saveResult } from './history.js';

function fakeStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
    snapshot: () => data,
  };
}

describe('readHistory', () => {
  it('returns an empty list when nothing is stored', () => {
    expect(readHistory(fakeStorage())).toEqual([]);
  });

  it('returns the stored entries', () => {
    const storage = fakeStorage({ 'grade-history': '[{"score":88,"letter":"B"}]' });

    expect(readHistory(storage)).toEqual([{ score: 88, letter: 'B' }]);
  });

  it('returns an empty list when the stored value is corrupt', () => {
    const storage = fakeStorage({ 'grade-history': 'not json' });

    expect(readHistory(storage)).toEqual([]);
  });
});

describe('saveResult', () => {
  it('puts the newest result first', () => {
    const storage = fakeStorage();

    saveResult({ score: 70, letter: 'C' }, storage);
    const entries = saveResult({ score: 90, letter: 'B' }, storage);

    expect(entries.map((entry) => entry.score)).toEqual([90, 70]);
  });

  it('keeps only the last five results', () => {
    const storage = fakeStorage();

    for (let i = 1; i <= 7; i += 1) {
      saveResult({ score: i * 10, letter: 'A' }, storage);
    }

    const entries = readHistory(storage);
    expect(entries).toHaveLength(MAX_ENTRIES);
    expect(entries[0].score).toBe(70);
  });
});

describe('clearHistory', () => {
  it('removes the stored entries', () => {
    const storage = fakeStorage({ 'grade-history': '[]' });

    expect(clearHistory(storage)).toEqual([]);
    expect(storage.snapshot()['grade-history']).toBeUndefined();
  });
});

describe('averageScore', () => {
  it('returns zero when there are no entries', () => {
    expect(averageScore([])).toBe(0);
  });

  it('averages the stored scores', () => {
    expect(averageScore([{ score: 90 }, { score: 80 }, { score: 70 }])).toBe(80);
  });
});
