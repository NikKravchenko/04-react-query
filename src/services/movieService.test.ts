import axios from 'axios';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { movies } from '../test/fixtures';
import { fetchMovies } from './movieService';

vi.mock('axios');

describe('fetchMovies', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('requests the given page of TMDB search with a bearer token', async () => {
    vi.stubEnv('VITE_TMDB_TOKEN', 'test-token');
    const data = { page: 2, results: movies, total_pages: 7, total_results: 140 };
    vi.mocked(axios.get).mockResolvedValue({ data });

    const result = await fetchMovies({ query: 'inception', page: 2 });

    expect(axios.get).toHaveBeenCalledWith(
      'https://api.themoviedb.org/3/search/movie',
      expect.objectContaining({
        params: expect.objectContaining({ query: 'inception', page: 2 }),
        headers: { Authorization: 'Bearer test-token' },
      }),
    );
    expect(result).toEqual(data);
  });
});
