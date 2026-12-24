import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../test/fixtures';
import MovieGrid from './MovieGrid';

describe('MovieGrid', () => {
  it('renders a card with poster and title for every movie', () => {
    render(<MovieGrid movies={movies} onSelect={vi.fn()} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    const img = screen.getByAltText('Inception');
    expect(img).toHaveAttribute('src', 'https://image.tmdb.org/t/p/w500/poster-1.jpg');
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(screen.getByRole('heading', { name: 'Interstellar' })).toBeInTheDocument();
  });

  it('passes the clicked movie to onSelect', async () => {
    const onSelect = vi.fn();
    render(<MovieGrid movies={movies} onSelect={onSelect} />);
    await userEvent.click(screen.getByAltText('Interstellar'));
    expect(onSelect).toHaveBeenCalledWith(movies[1]);
  });
});

describe('MovieGrid without a poster', () => {
  it('uses a local placeholder instead of a broken TMDB url', () => {
    const noPoster = { ...movies[0], poster_path: null as unknown as string };
    render(<MovieGrid movies={[noPoster]} onSelect={vi.fn()} />);
    expect(screen.getByAltText('Inception')).toHaveAttribute('src', '/no-image.svg');
  });
});
