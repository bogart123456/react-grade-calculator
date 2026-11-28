import { describe, expect, it } from 'vitest';
import {
  COMPONENT_WEIGHTS,
  computeGrade,
  computeWeightedScore,
  letterGrade,
  roundToTwo,
} from './grade.js';

describe('computeWeightedScore', () => {
  it('weights each component and returns the total', () => {
    const score = computeWeightedScore({ quiz: 80, exam: 85, project: 90 });

    // 80*0.3 + 85*0.5 + 90*0.2 = 24 + 42.5 + 18 = 84.5
    expect(score).toBe(84.5);
    expect(COMPONENT_WEIGHTS.quiz + COMPONENT_WEIGHTS.exam + COMPONENT_WEIGHTS.project).toBe(1);
  });

  it('returns 100 when every component is perfect', () => {
    expect(computeWeightedScore({ quiz: 100, exam: 100, project: 100 })).toBe(100);
  });

  it('rejects a score above 100', () => {
    expect(() => computeWeightedScore({ quiz: 101, exam: 80, project: 80 })).toThrow(RangeError);
    expect(() => computeWeightedScore({ quiz: 101, exam: 80, project: 80 })).toThrow(
      'Quiz score must be between 0 and 100.',
    );
  });

  it('rejects a negative score', () => {
    expect(() => computeWeightedScore({ quiz: 80, exam: -1, project: 80 })).toThrow(
      'Exam score must be between 0 and 100.',
    );
  });

  it('rejects a value that is not a number', () => {
    expect(() => computeWeightedScore({ quiz: 80, exam: 80, project: 'high' })).toThrow(TypeError);
  });

  it('rejects a missing component', () => {
    expect(() => computeWeightedScore({ exam: 80, project: 80 })).toThrow(TypeError);
    expect(() => computeWeightedScore()).toThrow('Quiz score must be a number.');
  });
});

describe('letterGrade', () => {
  it('maps each range to its letter', () => {
    expect(letterGrade(98)).toBe('A');
    expect(letterGrade(95)).toBe('A');
    expect(letterGrade(90)).toBe('B');
    expect(letterGrade(85)).toBe('B');
    expect(letterGrade(75)).toBe('C');
    expect(letterGrade(65)).toBe('D');
    expect(letterGrade(59)).toBe('F');
  });

  it('treats the A boundary of 95 correctly', () => {
    expect(letterGrade(95)).toBe('A');
    expect(letterGrade(94.99)).toBe('B');
  });

  it('treats the pass boundary of 60 as a D, not an F', () => {
    expect(letterGrade(60)).toBe('D');
    expect(letterGrade(59.99)).toBe('F');
  });

  it('treats the B boundary of 80 correctly', () => {
    expect(letterGrade(80)).toBe('B');
    expect(letterGrade(79.99)).toBe('C');
  });
});

describe('computeGrade', () => {
  it('returns the score and letter together for a typical case', () => {
    expect(computeGrade({ quiz: 95, exam: 95, project: 95 })).toEqual({ score: 95, letter: 'A' });
  });

  it('rounds to two decimals before choosing the letter', () => {
    const result = computeGrade({ quiz: 89.99, exam: 89.99, project: 89.99 });

    expect(result.score).toBe(89.99);
    expect(result.letter).toBe('B');
  });
});

describe('roundToTwo', () => {
  it('keeps two decimals', () => {
    expect(roundToTwo(1.005)).toBe(1.01);
    expect(roundToTwo(84.4999)).toBe(84.5);
  });
});
