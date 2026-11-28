import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

beforeEach(() => {
  window.localStorage.clear();
});

async function fillScores({ quiz, exam, project }) {
  const user = userEvent.setup();

  await user.type(screen.getByRole('spinbutton', { name: /quiz/i }), String(quiz));
  await user.type(screen.getByRole('spinbutton', { name: /exam/i }), String(exam));
  await user.type(screen.getByRole('spinbutton', { name: /project/i }), String(project));

  return user;
}

describe('App', () => {
  it('shows the computed score and letter grade', async () => {
    render(<App />);
    const user = await fillScores({ quiz: 80, exam: 85, project: 90 });

    await user.click(screen.getByRole('button', { name: /compute grade/i }));

    expect(screen.getByText('Final score: 84.5')).toBeInTheDocument();
    expect(screen.getByText('Letter grade: B')).toBeInTheDocument();
  });

  it('shows an error when a score is out of range', async () => {
    render(<App />);
    const user = await fillScores({ quiz: 120, exam: 80, project: 80 });

    await user.click(screen.getByRole('button', { name: /compute grade/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Quiz score must be between 0 and 100.',
    );
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('asks for all three scores before computing', async () => {
    render(<App />);
    const user = userEvent.setup();
    await user.type(screen.getByRole('spinbutton', { name: /quiz/i }), '80');

    await user.click(screen.getByRole('button', { name: /compute grade/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Please fill in all three scores.',
    );
  });

  it('clears the form and the result', async () => {
    render(<App />);
    const user = await fillScores({ quiz: 70, exam: 70, project: 70 });
    await user.click(screen.getByRole('button', { name: /compute grade/i }));
    expect(screen.getByRole('status')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear/i }));

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.getByRole('spinbutton', { name: /quiz/i })).toHaveValue(null);
  });

  it('keeps a short history of the last results', async () => {
    render(<App />);
    const user = await fillScores({ quiz: 70, exam: 70, project: 70 });
    await user.click(screen.getByRole('button', { name: /compute grade/i }));

    expect(screen.getByRole('heading', { name: /recent results/i })).toBeInTheDocument();
    expect(screen.getByText('70 - C')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('grade-history'))).toHaveLength(1);
  });

  it('removes the stored history when the form is cleared', async () => {
    render(<App />);
    const user = await fillScores({ quiz: 80, exam: 80, project: 80 });
    await user.click(screen.getByRole('button', { name: /compute grade/i }));

    await user.click(screen.getByRole('button', { name: /clear/i }));

    expect(screen.queryByRole('heading', { name: /recent results/i })).not.toBeInTheDocument();
    expect(window.localStorage.getItem('grade-history')).toBeNull();
  });
});
