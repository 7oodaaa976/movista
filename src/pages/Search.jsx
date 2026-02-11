import { useEffect, useMemo, useState } from "react";
import MovieCard from "../components/MovieCard";
import SkeletonGrid from "../components/SkeletonGrid";
import {
  discoverEgyptByKeyword,
  discoverEgyptWithFilters,
  getGenres,
  searchKeywords,
  searchMovies,
} from "../lib/tmdb";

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

export default function Search() {
  const [q, setQ] = useState("");
  const [year, setYear] = useState("");
  const [genreId, setGenreId] = useState("");
  const [egyptOnly, setEgyptOnly] = useState(false);

  const [genres, setGenres] = useState([]);
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const title = useMemo(() => (q.trim() ? `نتائج البحث عن: "${q.trim()}"` : "اكتشف أفلام مصرية"), [q]);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const g = await getGenres();
        if (alive) setGenres(g.genres || []);
      } catch {}
    })();
    return () => (alive = false);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [q, year, genreId, egyptOnly]);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setErr("");

        let data;

        if (q.trim()) {
          if (egyptOnly) {
            const kw = await searchKeywords(q.trim(), 1);
            const keywordId = (kw.results || [])[0]?.id;

            data = await discoverEgyptByKeyword({ page, keywordId, year, genreId });

            if (!keywordId) data = await discoverEgyptWithFilters({ page, year, genreId });
          } else {
            data = await searchMovies(q.trim(), page);
          }
        } else {
          data = await discoverEgyptWithFilters({ page, year, genreId });
        }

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
  }, [q, year, genreId, page, egyptOnly]);

  const pages = useMemo(() => buildPages(page, totalPages, 2), [page, totalPages]);

  const goTo = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="py-6">
      <h1 className="text-2xl font-bold text-white">{title}</h1>
      <p className="text-gray-400 mt-1">
        {q.trim()
          ? egyptOnly
            ? "بحث مصري فقط (Discover EG + Keyword)"
            : "بحث عام في TMDB"
          : "فلترة مصرية: بلد الأصل EG + النوع + السنة"}
      </p>

      {/* Controls */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث باسم الفيلم..."
          className="md:col-span-2 px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white outline-none focus:border-white/30"
        />

        <input
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="سنة (مثال: 2020)"
          className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white outline-none focus:border-white/30"
        />

        <select
          value={genreId}
          onChange={(e) => setGenreId(e.target.value)}
          className="px-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-white outline-none focus:border-white/30"
        >
          <option value="">كل الأنواع</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setEgyptOnly((v) => !v)}
          className={`px-3 py-2 rounded-xl border transition text-sm ${
            egyptOnly
              ? "bg-[color:var(--brand)] border-transparent text-white font-semibold"
              : "bg-white/5 border-white/10 text-gray-200 hover:bg-white/10"
          }`}
        >
          {egyptOnly ? "بحث مصري فقط: ON" : "بحث مصري فقط: OFF"}
        </button>

        <button
          onClick={() => {
            setQ("");
            setYear("");
            setGenreId("");
            setEgyptOnly(false);
          }}
          className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition text-sm text-gray-200"
        >
          Reset
        </button>
      </div>

      {/* Results */}
      {loading ? (
        <SkeletonGrid count={10} />
      ) : err ? (
        <div className="mt-8 text-red-300">Error: {err}</div>
      ) : movies.length === 0 ? (
        <div className="mt-8 text-gray-400">لا توجد نتائج.</div>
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
