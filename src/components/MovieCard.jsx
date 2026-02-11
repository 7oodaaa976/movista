import { Link } from "react-router-dom";
import { isFavorite, toggleFavorite } from "../lib/favorites";
import { useEffect, useState } from "react";

export default function MovieCard({ m }) {
  const posterUrl = m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : null;

  const [fav, setFav] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setFav(isFavorite(m.id));
  }, [m.id]);

  const onFav = (e) => {
    e.preventDefault();
    toggleFavorite({
      id: m.id,
      title: m.title,
      poster_path: m.poster_path,
      release_date: m.release_date,
      vote_average: m.vote_average,
    });
    setFav((v) => !v);
  };

  return (
    <Link
      to={`/movie/${m.id}`}
      className="relative block rounded-2xl overflow-hidden bg-[color:var(--bg-card)] border border-[color:var(--border)] hover:bg-[color:var(--bg-hover)] transition"
    >
      {/* Favorite */}
      <button
        onClick={onFav}
        className={`absolute top-2 left-2 z-10 w-9 h-9 rounded-full flex items-center justify-center backdrop-blur border transition
          ${
            fav
              ? "bg-[color:var(--brand)] text-white border-transparent"
              : "bg-black/40 text-white border-white/20 hover:bg-black/60"
          }`}
        title="Favorite"
      >
        {fav ? "❤️" : "🤍"}
      </button>

      {/* Poster */}
      <div className="aspect-[2/3] bg-black/40 relative">
        {!imgLoaded && !imgError && <div className="absolute inset-0 bg-white/5 animate-pulse" />}

        {posterUrl && !imgError ? (
          <img
            src={posterUrl}
            alt={m.title}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgError(true)}
            className={`w-full h-full object-cover transition-opacity duration-300 ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
            No Poster
          </div>
        )}
      </div>

      <div className="p-3">
        <h3 className="font-semibold text-white line-clamp-1">{m.title}</h3>
        <p className="text-sm text-gray-400 mt-1">
          {m.release_date?.slice(0, 4) || "—"} • ⭐ {m.vote_average?.toFixed?.(1) || "—"}
        </p>
      </div>
    </Link>
  );
}
