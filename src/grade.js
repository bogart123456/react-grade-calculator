export const COMPONENT_WEIGHTS = {
  quiz: 0.3,
  exam: 0.5,
  project: 0.2,
};

export const MIN_SCORE = 0;
export const MAX_SCORE = 100;

function assertScore(value, label) {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    throw new TypeError(`${label} must be a number.`);
  }
  if (value < MIN_SCORE || value > MAX_SCORE) {
    throw new RangeError(`${label} must be between 0 and 100.`);
  }
}

export function roundToTwo(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function computeWeightedScore(scores) {
  const { quiz, exam, project } = scores ?? {};

  assertScore(quiz, 'Quiz score');
  assertScore(exam, 'Exam score');
  assertScore(project, 'Project score');

  const total =
    quiz * COMPONENT_WEIGHTS.quiz +
    exam * COMPONENT_WEIGHTS.exam +
    project * COMPONENT_WEIGHTS.project;

  return roundToTwo(total);
}

export function letterGrade(score) {
  if (score >= 90) {
    return 'A';
  }
  if (score >= 80) {
    return 'B';
  }
  if (score >= 70) {
    return 'C';
  }
  if (score >= 60) {
    return 'D';
  }
  return 'F';
}

export function computeGrade(scores) {
  const score = computeWeightedScore(scores);
  return { score, letter: letterGrade(score) };
}
