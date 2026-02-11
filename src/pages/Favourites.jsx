import { useEffect, useState } from "react";
import MovieCard from "../components/MovieCard";
import { getFavorites } from "../lib/favorites";

export default function Favorites() {
  const [movies, setMovies] = useState([]);

  useEffect(() => {
    const load = () => setMovies(getFavorites());
    load();

    window.addEventListener("favorites:changed", load);
    return () => window.removeEventListener("favorites:changed", load);
  }, []);
  useEffect(() => {
  const load = () => setMovies(getFavorites());
  load();

  window.addEventListener("favorites:changed", load);
  window.addEventListener("storage", load); // ✅ لو اتغيرت من تاب تاني

  return () => {
    window.removeEventListener("favorites:changed", load);
    window.removeEventListener("storage", load);
  };
}, []);


  return (
    <div className="py-6">
      <h1 className="text-2xl font-bold text-white">
        المفضلة <span className="text-[color:var(--brand)]">❤️</span>
      </h1>

      {movies.length === 0 ? (
        <p className="mt-8 text-gray-400">مفيش أفلام في المفضلة لسه.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {movies.map((m) => (
            <MovieCard key={m.id} m={m} />
          ))}
        </div>
      )}
    </div>
  );
}
