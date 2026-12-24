import type { Movie } from '../types/movie';

export const movies: Movie[] = [
  {
    id: 1,
    poster_path: '/poster-1.jpg',
    backdrop_path: '/backdrop-1.jpg',
    title: 'Inception',
    overview: 'A thief who steals corporate secrets through dreams.',
    release_date: '2010-07-15',
    vote_average: 8.4,
  },
  {
    id: 2,
    poster_path: '/poster-2.jpg',
    backdrop_path: '/backdrop-2.jpg',
    title: 'Interstellar',
    overview: 'A team of explorers travel through a wormhole.',
    release_date: '2014-11-05',
    vote_average: 8.6,
  },
];
