import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SearchBar from './SearchBar';

vi.mock('react-hot-toast', () => ({ default: { error: vi.fn() } }));

describe('SearchBar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the required markup', () => {
    render(<SearchBar onSubmit={vi.fn()} />);
    const link = screen.getByRole('link', { name: 'Powered by TMDB' });
    expect(link).toHaveAttribute('href', 'https://www.themoviedb.org/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    const input = screen.getByPlaceholderText('Search movies...');
    expect(input).toHaveAttribute('name', 'query');
    expect(input).toHaveAttribute('autocomplete', 'off');
    expect(screen.getByRole('button', { name: 'Search' })).toHaveAttribute(
      'type',
      'submit',
    );
  });

  it('shows a toast and does not submit an empty query', async () => {
    const onSubmit = vi.fn();
    render(<SearchBar onSubmit={onSubmit} />);
    await userEvent.type(screen.getByPlaceholderText('Search movies...'), '   ');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(toast.error).toHaveBeenCalledWith('Please enter your search query.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits a trimmed query', async () => {
    const onSubmit = vi.fn();
    render(<SearchBar onSubmit={onSubmit} />);
    await userEvent.type(screen.getByPlaceholderText('Search movies...'), '  dune ');
    await userEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(onSubmit).toHaveBeenCalledWith('dune');
    expect(toast.error).not.toHaveBeenCalled();
  });
});
