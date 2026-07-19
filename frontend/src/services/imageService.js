const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// destination (normalized) -> { url, photographer, photographerUrl } | null.
// A session-level cache: reopening the same trip, or two different
// trips to the same destination, never re-triggers the network call —
// this is IN ADDITION to the backend's own cache (see
// backend/src/services/imageService.js), not a replacement for it.
const imageCache = new Map();

function normalizeKey(destination) {
  return destination.trim().toLowerCase();
}

/*
  getDestinationImage(destination)
  ---------------------------------
  Fetches a real photo for the destination from our backend (which
  itself calls Unsplash — see the backend service of the same name).
  Resolves to `null` — never rejects — if anything goes wrong, so the
  caller (DashboardHero) can always fall back to its CSS gradient
  without needing its own try/catch.
*/
export async function getDestinationImage(destination) {
  const cacheKey = normalizeKey(destination);
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey);
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/image/search?destination=${encodeURIComponent(destination)}`
    );
    const payload = await response.json();
    const image = payload?.data ?? null;

    imageCache.set(cacheKey, image);
    return image;
  } catch {
    return null;
  }
}
