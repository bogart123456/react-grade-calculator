import { useState } from 'react';
import { COMPONENT_WEIGHTS, computeGrade } from './grade.js';
import { averageScore, clearHistory, readHistory, saveResult } from './history.js';

const FIELDS = [
  { key: 'quiz', label: 'Quiz', weight: COMPONENT_WEIGHTS.quiz },
  { key: 'exam', label: 'Exam', weight: COMPONENT_WEIGHTS.exam },
  { key: 'project', label: 'Project', weight: COMPONENT_WEIGHTS.project },
];

const EMPTY_FORM = { quiz: '', exam: '', project: '' };

export default function App() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [history, setHistory] = useState(() => readHistory());

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    setResult(null);

    const missing = FIELDS.some((field) => form[field.key].trim() === '');
    if (missing) {
      setError('Please fill in all three scores.');
      return;
    }

    const scores = {
      quiz: Number(form.quiz),
      exam: Number(form.exam),
      project: Number(form.project),
    };

    try {
      const grade = computeGrade(scores);
      setResult(grade);
      setHistory(saveResult({ ...grade, at: new Date().toISOString() }));
      setError('');
    } catch (problem) {
      setError(problem.message);
    }
  }

  function handleReset() {
    setForm(EMPTY_FORM);
    setResult(null);
    setError('');
    setHistory(clearHistory());
  }

  return (
    <main className="page">
      <section className="card">
        <h1>Grade Calculator</h1>
        <p className="hint">
          Enter the three scores from 0 to 100. The final grade uses the weights
          quiz 30 percent, exam 50 percent, and project 20 percent.
        </p>

        <form onSubmit={handleSubmit}>
          {FIELDS.map((field) => (
            <label key={field.key} className="field">
              <span>
                {field.label} ({field.weight * 100}%)
              </span>
              <input
                type="number"
                name={field.key}
                value={form[field.key]}
                onChange={handleChange}
                placeholder="0 to 100"
              />
            </label>
          ))}

          <div className="actions">
            <button type="submit">Compute grade</button>
            <button type="button" className="secondary" onClick={handleReset}>
              Clear
            </button>
          </div>
        </form>

        {error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : null}

        {result ? (
          <div className="result" role="status">
            <p className="score">Final score: {result.score}</p>
            <p className="letter">Letter grade: {result.letter}</p>
          </div>
        ) : null}

        {history.length > 0 ? (
          <section className="history">
            <h2>Recent results</h2>
            <p className="average">Average: {averageScore(history)}</p>
            <ul>
              {history.map((entry, index) => (
                <li key={`${entry.at}-${index}`}>
                  {entry.score} - {entry.letter}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </section>
    </main>
  );
}
