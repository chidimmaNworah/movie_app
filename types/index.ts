export type Movie = {
    id: number;
    poster_path: string;
    title: string;
    vote_average: number;
    release_date: string;
};

export type TrendingMovies = {
    id: number;
    poster_path: string;
    title: string;
    vote_average: number;
    release_date: string;
};

export type TrendingCardProps = {
    movie_id: number;
    poster_url: string;
    title: string;
    index: number;
};
