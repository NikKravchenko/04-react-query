import { useQuery } from '@tanstack/react-query';
import { useCallback, useEffect, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import ReactPaginateModule from 'react-paginate';
import { fetchMovies } from '../../services/movieService';
import type { Movie } from '../../types/movie';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import Loader from '../Loader/Loader';
import MovieGrid from '../MovieGrid/MovieGrid';
import MovieModal from '../MovieModal/MovieModal';
import SearchBar from '../SearchBar/SearchBar';
import css from './App.module.css';

// react-paginate ships CommonJS; Vite's dev server can hand over the whole module object
type ReactPaginateType = typeof ReactPaginateModule;
const ReactPaginate =
  (ReactPaginateModule as unknown as { default?: ReactPaginateType }).default ??
  ReactPaginateModule;

// TMDB search does not serve pages beyond 500
const MAX_TMDB_PAGES = 500;

export default function App() {
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const { data, isLoading, isError, isSuccess, isPlaceholderData } = useQuery({
    queryKey: ['movies', query, page],
    queryFn: () => fetchMovies({ query, page }),
    enabled: query !== '',
    // Keep the previous page on screen while the next page of the same query loads
    placeholderData: (previousData, previousQuery) =>
      previousQuery?.queryKey[1] === query ? previousData : undefined,
  });

  const movies = data?.results ?? [];
  const totalPages = Math.min(data?.total_pages ?? 0, MAX_TMDB_PAGES);

  useEffect(() => {
    if (isSuccess && !isPlaceholderData && data.results.length === 0) {
      toast.error('No movies found for your request.');
    }
  }, [isSuccess, isPlaceholderData, data]);

  const handleSearch = (newQuery: string) => {
    setQuery(newQuery);
    setPage(1);
  };

  const closeModal = useCallback(() => setSelectedMovie(null), []);

  return (
    <div className={css.app}>
      <SearchBar onSubmit={handleSearch} />
      {totalPages > 1 && (
        <ReactPaginate
          pageCount={totalPages}
          pageRangeDisplayed={5}
          marginPagesDisplayed={1}
          onPageChange={({ selected }) => setPage(selected + 1)}
          forcePage={page - 1}
          containerClassName={css.pagination}
          activeClassName={css.active}
          nextLabel="→"
          previousLabel="←"
        />
      )}
      {isLoading && <Loader />}
      {isError && <ErrorMessage />}
      {movies.length > 0 && <MovieGrid movies={movies} onSelect={setSelectedMovie} />}
      {selectedMovie && <MovieModal movie={selectedMovie} onClose={closeModal} />}
      <Toaster />
    </div>
  );
}
