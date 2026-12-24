import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { movies } from '../../test/fixtures';
import MovieModal from './MovieModal';

const movie = movies[0];

describe('MovieModal', () => {
  it('renders movie details into document.body', () => {
    const { container } = render(<MovieModal movie={movie} onClose={vi.fn()} />);
    const dialog = screen.getByRole('dialog');
    expect(container).not.toContainElement(dialog);
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('heading', { name: 'Inception' })).toBeInTheDocument();
    expect(screen.getByAltText('Inception')).toHaveAttribute(
      'src',
      'https://image.tmdb.org/t/p/original/backdrop-1.jpg',
    );
    expect(screen.getByText(movie.overview)).toBeInTheDocument();
    expect(screen.getByText('2010-07-15')).toBeInTheDocument();
    expect(screen.getByText('8.4/10')).toBeInTheDocument();
  });

  it('closes by the close button, Escape and backdrop click, but not by a click inside', async () => {
    const onClose = vi.fn();
    render(<MovieModal movie={movie} onClose={onClose} />);

    await userEvent.click(screen.getByRole('heading', { name: 'Inception' }));
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Close modal' }));
    fireEvent.keyDown(document, { key: 'Escape' });
    await userEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it('locks body scroll while open and restores it on close', () => {
    document.body.style.overflow = 'auto';
    const { unmount } = render(<MovieModal movie={movie} onClose={vi.fn()} />);
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('removes the Escape listener after closing', () => {
    const onClose = vi.fn();
    const { unmount } = render(<MovieModal movie={movie} onClose={onClose} />);
    unmount();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });
});
