import { NavLink, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Movie from "./pages/Movie";
import { favoritesCount } from "./lib/favorites";
import Favorites from "./pages/Favourites";

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-xl transition ${isActive ? "bg-white/10 text-white" : "text-gray-300 hover:bg-white/5"
  }`;

export default function App() {
  const [favCount, setFavCount] = useState(favoritesCount());

  useEffect(() => {
    const update = () => setFavCount(favoritesCount());
    window.addEventListener("favorites:changed", update);
    return () => window.removeEventListener("favorites:changed", update);
  }, []);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 backdrop-blur bg-black/40 border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <NavLink to="/" className="font-bold text-xl">
            <span className="text-white">Mov</span>
            <span className="text-[color:var(--brand)]">ista</span>
          </NavLink>


          <nav className="flex gap-2">
            <NavLink to="/" className={linkClass} end>
              الرئيسية
            </NavLink>
            <NavLink to="/search" className={linkClass}>
             ابحث
            </NavLink>
            <NavLink to="/favorites" className={linkClass}>
              المفضلة
              {favCount > 0 && (
                <span className="ms-2 text-xs px-2 py-0.5 rounded-full bg-[color:var(--brand)] text-white">
                  {favCount}
                </span>
              )}
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/movie/:id" element={<Movie />} />
          <Route path="*" element={<div className="p-6">404</div>} />
        </Routes>
      </main>
    </div>
  );
}
