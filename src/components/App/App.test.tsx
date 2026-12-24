import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast from 'react-hot-toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchMovies } from '../../services/movieService';
import { movies } from '../../test/fixtures';
import { renderWithClient } from '../../test/renderWithClient';
import type { MoviesResponse } from '../../types/movie';
import App from './App';

vi.mock('../../services/movieService', () => ({ fetchMovies: vi.fn() }));
vi.mock('react-hot-toast', () => ({
  default: Object.assign(vi.fn(), { error: vi.fn() }),
  Toaster: () => null,
}));

const response = (results = movies, total_pages = 1, page = 1): MoviesResponse => ({
  page,
  results,
  total_pages,
  total_results: results.length * total_pages,
});

const search = async (query: string) => {
  const input = screen.getByPlaceholderText('Search movies...');
  await userEvent.clear(input);
  await userEvent.type(input, query);
  await userEvent.click(screen.getByRole('button', { name: 'Search' }));
};

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not request anything before the first search', () => {
    renderWithClient(<App />);
    expect(fetchMovies).not.toHaveBeenCalled();
  });

  it('shows the loader, then the movie grid for the first page', async () => {
    let resolve: (value: MoviesResponse) => void = () => {};
    vi.mocked(fetchMovies).mockReturnValue(new Promise((r) => (resolve = r)));
    renderWithClient(<App />);
    await search('inception');
    expect(await screen.findByText('Loading movies, please wait...')).toBeInTheDocument();
    resolve(response());
    expect(await screen.findByAltText('Inception')).toBeInTheDocument();
    expect(fetchMovies).toHaveBeenCalledWith({ query: 'inception', page: 1 });
  });

  it('renders pagination only when there is more than one page', async () => {
    vi.mocked(fetchMovies).mockResolvedValueOnce(response(movies, 1));
    renderWithClient(<App />);
    await search('inception');
    expect(await screen.findByAltText('Inception')).toBeInTheDocument();
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();

    vi.mocked(fetchMovies).mockResolvedValueOnce(response(movies, 5));
    await search('star');
    expect(await screen.findByRole('navigation')).toBeInTheDocument();
  });

  it('requests the selected page and marks it active', async () => {
    vi.mocked(fetchMovies).mockImplementation(async ({ page }) =>
      response(page === 1 ? movies : [movies[1]], 5, page),
    );
    renderWithClient(<App />);
    await search('star');
    await userEvent.click(await screen.findByRole('button', { name: 'Page 3' }));
    await waitFor(() =>
      expect(fetchMovies).toHaveBeenLastCalledWith({ query: 'star', page: 3 }),
    );
    await waitFor(() =>
      expect(screen.queryByAltText('Inception')).not.toBeInTheDocument(),
    );
    expect(screen.getByRole('button', { name: /Page 3/ }).closest('li')).toHaveClass(
      'active',
    );
  });

  it('starts a new search from the first page', async () => {
    vi.mocked(fetchMovies).mockImplementation(async ({ page }) =>
      response(movies, 5, page),
    );
    renderWithClient(<App />);
    await search('star');
    await userEvent.click(await screen.findByRole('button', { name: 'Page 2' }));
    await waitFor(() =>
      expect(fetchMovies).toHaveBeenLastCalledWith({ query: 'star', page: 2 }),
    );
    await search('dune');
    await waitFor(() =>
      expect(fetchMovies).toHaveBeenLastCalledWith({ query: 'dune', page: 1 }),
    );
  });

  it('does not show results of a previous query while a new one loads', async () => {
    let resolve: (value: MoviesResponse) => void = () => {};
    vi.mocked(fetchMovies)
      .mockResolvedValueOnce(response())
      .mockReturnValueOnce(new Promise((r) => (resolve = r)));
    renderWithClient(<App />);
    await search('inception');
    expect(await screen.findByAltText('Inception')).toBeInTheDocument();
    await search('interstellar');
    expect(screen.queryByAltText('Inception')).not.toBeInTheDocument();
    resolve(response([movies[1]]));
    expect(await screen.findByAltText('Interstellar')).toBeInTheDocument();
  });

  it('notifies when nothing is found', async () => {
    vi.mocked(fetchMovies).mockResolvedValue(response([], 0));
    renderWithClient(<App />);
    await search('qwertyuiop');
    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('No movies found for your request.'),
    );
    expect(toast.error).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows the error message on HTTP error', async () => {
    vi.mocked(fetchMovies).mockRejectedValue(new Error('500'));
    renderWithClient(<App />);
    await search('broken');
    expect(
      await screen.findByText('There was an error, please try again...'),
    ).toBeInTheDocument();
  });

  it('opens the modal for a selected movie and closes it', async () => {
    vi.mocked(fetchMovies).mockResolvedValue(response());
    renderWithClient(<App />);
    await search('inception');
    await userEvent.click(await screen.findByAltText('Inception'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Close modal' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('App with a huge result set', () => {
  it('limits pagination to the 500 pages TMDB can serve', async () => {
    vi.mocked(fetchMovies).mockResolvedValue(response(movies, 900));
    renderWithClient(<App />);
    await search('love');
    expect(await screen.findByRole('button', { name: 'Page 500' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Page 900' })).not.toBeInTheDocument();
  });
});
