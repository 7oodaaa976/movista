export default function WatchLinks({ title }) {
  const q = encodeURIComponent(title || "");

  const links = [
    { name: "Watch iT", url: `https://www.google.com/search?q=${q}+Watch+It` },
    { name: "Shahid", url: `https://www.google.com/search?q=${q}+Shahid` },
    { name: "Netflix", url: `https://www.google.com/search?q=${q}+Netflix` },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {links.map((l) => (
        <a
          key={l.name}
          href={l.url}
          target="_blank"
          rel="noreferrer"
          className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition text-sm"
        >
          {l.name}
        </a>
      ))}
    </div>
  );
}
