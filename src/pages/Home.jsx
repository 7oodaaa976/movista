import { useEffect, useMemo, useState } from "react";
import { discoverEgyptMovies } from "../lib/tmdb";
import MovieCard from "../components/MovieCard";
import SkeletonGrid from "../components/SkeletonGrid";

function buildPages(page, totalPages, windowSize = 2) {
  const pages = [];
  const start = Math.max(1, page - windowSize);
  const end = Math.min(totalPages, page + windowSize);

  pages.push(1);
  if (start > 2) pages.push("...");

  for (let p = start; p <= end; p++) {
    if (p !== 1 && p !== totalPages) pages.push(p);
  }

  if (end < totalPages - 1) pages.push("...");
  if (totalPages > 1) pages.push(totalPages);

  return [...new Set(pages)];
}

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setErr("");
        const data = await discoverEgyptMovies(page);

        if (!alive) return;
        setMovies(data.results || []);
        setTotalPages(Math.min(data.total_pages || 1, 500));
      } catch (e) {
        if (alive) setErr(e.message || "Error");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => (alive = false);
  }, [page]);

  const pages = useMemo(() => buildPages(page, totalPages, 2), [page, totalPages]);

  const goTo = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="py-6">
      <h1 className="text-2xl font-bold text-white">
        كتالوج الأفلام المصرية <span className="text-[color:var(--brand)]">🎬</span>
      </h1>
      <p className="text-gray-400 mt-1">بوسترات + معلومات + تريلر + روابط رسمية</p>

      {loading ? (
        <SkeletonGrid count={10} />
      ) : err ? (
        <p className="mt-8 text-red-300">Error: {err}</p>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {movies.map((m) => (
              <MovieCard key={m.id} m={m} />
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => goTo(Math.max(1, page - 1))}
              className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 disabled:opacity-40 hover:bg-white/10 transition"
            >
              Prev
            </button>

            {pages.map((p, idx) =>
              p === "..." ? (
                <span key={`dots-${idx}`} className="px-2 text-gray-400">
                  ...
                </span>
              ) : (
                <button
                  key={p}
                  onClick={() => goTo(p)}
                  className={`w-10 h-10 rounded-xl border transition ${
                    p === page
                      ? "bg-[color:var(--brand)] border-transparent text-white font-semibold"
                      : "bg-white/5 border-white/10 text-gray-200 hover:bg-white/10"
                  }`}
                >
                  {p}
                </button>
              )
            )}

            <button
              disabled={page >= totalPages}
              onClick={() => goTo(Math.min(totalPages, page + 1))}
              className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 disabled:opacity-40 hover:bg-white/10 transition"
            >
              Next
            </button>

            <div className="ms-auto text-sm text-gray-400">
              Page <span className="text-white font-semibold">{page}</span> /{" "}
              <span className="text-white font-semibold">{totalPages}</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
