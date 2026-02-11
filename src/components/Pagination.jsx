export default function Pagination({ page, totalPages, onPrev, onNext }) {
  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div className="mt-6 flex items-center gap-2">
      <button
        disabled={!canPrev}
        onClick={onPrev}
        className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 disabled:opacity-40 hover:bg-white/10 transition"
      >
        Prev
      </button>

      <div className="text-gray-300 text-sm">
        Page <span className="text-white font-semibold">{page}</span> /{" "}
        <span className="text-white font-semibold">{totalPages}</span>
      </div>

      <button
        disabled={!canNext}
        onClick={onNext}
        className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 disabled:opacity-40 hover:bg-white/10 transition"
      >
        Next
      </button>
    </div>
  );
}
