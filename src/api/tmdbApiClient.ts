const TMDB_BASE_URL = 'https://api.themoviedb.org';
const TMDB_SEARCH_PATH = '/3/search/movie';

export interface TmdbSearchResult {
  page: number;
  results: unknown[];
  total_pages: number;
  total_results: number;
  [key: string]: unknown;
}

export async function getMovieByUaName(movieName: string): Promise<TmdbSearchResult> {
  const token = process.env.TMDB_BEARER_TOKEN || process.env.TMDB_API_TOKEN;
  if (!token) {
    throw new Error('TMDB_BEARER_TOKEN environment variable is not set.');
  }

  const url = new URL(TMDB_SEARCH_PATH, TMDB_BASE_URL);
  url.searchParams.set('query', movieName);
  url.searchParams.set('language', 'uk-UA');
  url.searchParams.set('page', '1');

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Failed to get movie info: ${response.status} ${message}`);
  }

  return (await response.json()) as TmdbSearchResult;
}
