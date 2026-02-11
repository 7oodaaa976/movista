const KEY = "masr_movies_favorites";

export function getFavorites() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    
    localStorage.removeItem(KEY);
    return [];
  }
}


export function favoritesCount() {
  return getFavorites().length;
}

export function isFavorite(id) {
  return getFavorites().some((m) => m.id === id);
}

export function notifyFavoritesChanged() {
  window.dispatchEvent(new Event("favorites:changed"));
}

export function toggleFavorite(movie) {
  const favs = getFavorites();
  const exists = favs.find((m) => m.id === movie.id);

  const updated = exists ? favs.filter((m) => m.id !== movie.id) : [...favs, movie];

  localStorage.setItem(KEY, JSON.stringify(updated));
  notifyFavoritesChanged();
  return updated;
}
