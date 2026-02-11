const BASE = "https://api.themoviedb.org/3";

export async function tmdb(path, params = {}) {
  const apiKey = import.meta.env.VITE_TMDB_KEY;
  if (!apiKey) throw new Error("Missing VITE_TMDB_KEY in .env");

  const url = new URL(BASE + path);
  url.searchParams.set("api_key", apiKey);
  url.searchParams.set("language", "ar");
  url.searchParams.set("include_adult", "false");

  Object.entries(params).forEach(([k, v]) => {
    if (v !== "" && v !== null && v !== undefined) url.searchParams.set(k, v);
  });

  const res = await fetch(url);
  if (!res.ok) throw new Error("TMDB request failed");
  return res.json();
}

// ===== Discover Egypt =====
export const discoverEgyptMovies = (page = 1) =>
  tmdb("/discover/movie", {
    page,
    with_origin_country: "EG",
    sort_by: "popularity.desc",
  });

export const discoverEgyptWithFilters = ({ page = 1, year = "", genreId = "" }) =>
  tmdb("/discover/movie", {
    page,
    with_origin_country: "EG",
    sort_by: "popularity.desc",
    ...(year ? { primary_release_year: year } : {}),
    ...(genreId ? { with_genres: genreId } : {}),
  });

// ===== Search =====
export const searchMovies = (query, page = 1) => tmdb("/search/movie", { query, page });

// Egypt-only search via keyword (closest)
export const searchKeywords = (query, page = 1) => tmdb("/search/keyword", { query, page });

export const discoverEgyptByKeyword = ({ page = 1, keywordId, year = "", genreId = "" }) =>
  tmdb("/discover/movie", {
    page,
    with_origin_country: "EG",
    sort_by: "popularity.desc",
    ...(keywordId ? { with_keywords: keywordId } : {}),
    ...(year ? { primary_release_year: year } : {}),
    ...(genreId ? { with_genres: genreId } : {}),
  });

export const getGenres = () => tmdb("/genre/movie/list");

// ===== Movie Details =====
export const getMovieDetails = (id) => tmdb(`/movie/${id}`);
export const getMovieCredits = (id) => tmdb(`/movie/${id}/credits`);
export const getMovieVideos = (id) => tmdb(`/movie/${id}/videos`);
