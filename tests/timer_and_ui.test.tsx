import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../src/App';

describe('Under20 accessible UI & timer workflow', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ ok: true, python: true }),
      }),
    );
  });

  it('renders skip links, 20:00 timer, NeetCode 150 problem, and executes tests with failing diagnostics', async () => {
    render(<App />);

    // Skip links & heading
    expect(screen.getByText('Skip to problem statement')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Contains Duplicate' })).toBeInTheDocument();
    expect(screen.getByText('NeetCode #1 / 150')).toBeInTheDocument();

    // Timer starts at 20:00
    expect(screen.getByLabelText('Time remaining 20:00')).toBeInTheDocument();

    // Toggle timer Start -> Running -> Pause
    const startBtn = screen.getByRole('button', { name: /Start timer/i });
    fireEvent.click(startBtn);
    expect(screen.getByText('Running')).toBeInTheDocument();

    // Open Problem Bank drawer and search for "Coin Change"
    fireEvent.click(screen.getByRole('button', { name: /Browse NeetCode 150 problems/i }));
    const search = await screen.findByLabelText('Search NeetCode 150 problems');
    fireEvent.change(search, { target: { value: 'Coin Change' } });
    expect(screen.getByText('Showing 2 of 150 NeetCode 150 problems')).toBeInTheDocument();

    // Select Coin Change (#106)
    fireEvent.click(screen.getByRole('option', { name: /#106/i }));
    expect(screen.getByRole('heading', { name: 'Coin Change' })).toBeInTheDocument();

    // Run starter code (returns undefined) -> should show failing test diagnostics!
    fireEvent.click(screen.getByRole('button', { name: /Submit and check all test cases/i }));
    await waitFor(() => {
      expect(screen.getByText(/FAILED — 4 of 4 test cases failed/i)).toBeInTheDocument();
    });
    expect(screen.getByText(/Returned undefined/i)).toBeInTheDocument();
  });
});
