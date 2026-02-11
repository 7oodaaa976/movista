import { useEffect, useMemo, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getMovieCredits, getMovieDetails, getMovieVideos } from "../lib/tmdb";
import WatchLinks from "../components/WatchLinks";

export default function Movie() {
  const { id } = useParams();

  const [details, setDetails] = useState(null);
  const [cast, setCast] = useState([]);
  const [trailerKey, setTrailerKey] = useState("");
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  const poster = useMemo(() => {
    if (!details?.poster_path) return "";
    return `https://image.tmdb.org/t/p/w500${details.poster_path}`;
  }, [details]);

  const backdrop = useMemo(() => {
    if (!details?.backdrop_path) return "";
    return `https://image.tmdb.org/t/p/original${details.backdrop_path}`;
  }, [details]);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setErr("");

        const [d, c, v] = await Promise.all([
          getMovieDetails(id),
          getMovieCredits(id),
          getMovieVideos(id),
        ]);

        if (!alive) return;

        setDetails(d);
        setCast((c.cast || []).slice(0, 12));

        // اختار Trailer من YouTube
        const vids = v.results || [];
        const trailer =
          vids.find((x) => x.site === "YouTube" && x.type === "Trailer") ||
          vids.find((x) => x.site === "YouTube");
        setTrailerKey(trailer?.key || "");
      } catch (e) {
        if (alive) setErr(e.message || "Error");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) return <div className="p-6 text-gray-300">Loading...</div>;
  if (err) return <div className="p-6 text-red-300">Error: {err}</div>;
  if (!details) return <div className="p-6 text-gray-300">Not found</div>;

  return (
    <div className="py-6">
      <Link to="/" className="text-gray-300 hover:text-white">
        ← رجوع
      </Link>

      {/* Hero */}
      <div className="mt-4 rounded-3xl overflow-hidden border border-white/10 bg-white/5">
        <div className="relative">
          {backdrop ? (
            <img
              src={backdrop}
              alt=""
              className="w-full h-64 md:h-80 object-cover opacity-70"
            />
          ) : (
            <div className="w-full h-64 md:h-80 bg-white/5" />
          )}

          <div className="absolute inset-0 bg-linear-to-t from-[#0b0f19] via-[#0b0f19]/30 to-transparent" />

          <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 flex gap-4 md:gap-6 items-end">
            <div className="w-24 md:w-36 shrink-0 rounded-2xl overflow-hidden border border-white/10 bg-white/5">
              {poster ? (
                <img src={poster} alt={details.title} className="w-full" />
              ) : (
                <div className="aspect-2/3 flex items-center justify-center text-gray-400 text-sm">
                  No Poster
                </div>
              )}
            </div>

            <div className="pb-1">
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                {details.title}
              </h1>
              <p className="text-gray-300 mt-1">
                {details.release_date ? details.release_date.slice(0, 4) : "—"} •{" "}
                ⭐ {typeof details.vote_average === "number"
                  ? details.vote_average.toFixed(1)
                  : "—"}
                {details.runtime ? ` • ${details.runtime} دقيقة` : ""}
              </p>

              <div className="flex flex-wrap gap-2 mt-3">
                {(details.genres || []).slice(0, 4).map((g) => (
                  <span
                    key={g.id}
                    className="text-xs px-2 py-1 rounded-full bg-white/5 border border-white/10 text-gray-200"
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 md:p-6 grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <h2 className="text-white font-semibold text-lg">القصة</h2>
            <p className="text-gray-300 mt-2 leading-relaxed">
              {details.overview || "لا يوجد وصف متاح."}
            </p>

            <h2 className="text-white font-semibold text-lg mt-6">Trailer</h2>
            {trailerKey ? (
              <div className="mt-3 aspect-video rounded-2xl overflow-hidden border border-white/10 bg-black">
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${trailerKey}`}
                  title="Trailer"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <p className="text-gray-300 mt-2">لا يوجد تريلر متاح.</p>
            )}

            <h2 className="text-white font-semibold text-lg mt-6">الممثلين</h2>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {cast.map((p) => (
                <div
                  key={p.cast_id || p.credit_id}
                  className="rounded-2xl bg-white/5 border border-white/10 p-3"
                >
                  <div className="text-white text-sm font-semibold line-clamp-1">
                    {p.name}
                  </div>
                  <div className="text-gray-300 text-xs mt-1 line-clamp-1">
                    {p.character || "—"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="md:col-span-1">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <h3 className="text-white font-semibold">مشاهدة رسمية</h3>
              <p className="text-gray-300 text-sm mt-2">
                هنفتح لك صفحات رسمية/بحث آمن على المنصات.
              </p>
              <div className="mt-3">
                <WatchLinks title={details.title} />
              </div>

              <div className="mt-5 pt-5 border-t border-white/10">
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    details.title + " trailer"
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="block text-center px-3 py-2 rounded-xl bg-(color:var(--brand)) text-white font-semibold hover:opacity-90 transition"
                >
                  Search Trailer على YouTube
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
