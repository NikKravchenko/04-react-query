import axios from 'axios';
import type { MoviesResponse } from '../types/movie';

const SEARCH_URL = 'https://api.themoviedb.org/3/search/movie';

export interface FetchMoviesParams {
  query: string;
  page: number;
}

interface SearchMoviesRequestParams extends FetchMoviesParams {
  include_adult: boolean;
  language: string;
}

export const fetchMovies = async ({
  query,
  page,
}: FetchMoviesParams): Promise<MoviesResponse> => {
  const params: SearchMoviesRequestParams = {
    query,
    page,
    include_adult: false,
    language: 'en-US',
  };

  const response = await axios.get<MoviesResponse>(SEARCH_URL, {
    params,
    headers: {
      Authorization: `Bearer ${import.meta.env.VITE_TMDB_TOKEN}`,
    },
  });

  return response.data;
};
