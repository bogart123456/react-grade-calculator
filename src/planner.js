const LETTER_TARGETS = {
  A: 90,
  B: 80,
  C: 70,
  D: 60,
};

export function targetForLetter(letter) {
  const target = LETTER_TARGETS[letter];
  if (target === undefined) {
    throw new RangeError(`Unknown letter grade: ${letter}`);
  }
  return target;
}

export function pointsNeeded({ current, weight, target }) {
  if (weight <= 0 || weight > 1) {
    throw new RangeError('Weight must be between 0 and 1.');
  }
  if (target < 0 || target > 100) {
    throw new RangeError('Target must be between 0 and 100.');
  }

  const needed = (target - current * (1 - weight)) / weight;
  return Math.max(0, Math.min(100, Math.round(needed * 100) / 100));
}

export function examScoreForTarget({ quiz, exam, project, target }) {
  const current = quiz * 0.3 + exam * 0.5;
  return pointsNeeded({ current, weight: 0.2, target });
}

export function nextLetter(score) {
  const letters = Object.keys(LETTER_TARGETS);
  for (const letter of letters) {
    if (score < LETTER_TARGETS[letter]) {
      return letter;
    }
  }
  return null;
}

export function describeGap(score) {
  const next = nextLetter(score);
  if (next === null) {
    return 'Already at the top grade.';
  }
  const gap = Math.round((LETTER_TARGETS[next] - score) * 100) / 100;
  return `${gap} points to ${next}.`;
}
