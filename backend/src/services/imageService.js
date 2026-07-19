import { withTimeout } from "../utils/withTimeout.js";

const UNSPLASH_SEARCH_URL = "https://api.unsplash.com/search/photos";
const REQUEST_TIMEOUT_MS = 10000;

// destination (normalized) -> { url, photographer, photographerUrl } | null
// A `null` entry is cached too — if Unsplash has nothing for a weird
// destination string, we don't want to ask it again every request.
const imageCache = new Map();

function normalizeKey(text) {
  return text.trim().toLowerCase();
}

async function searchUnsplash(destination) {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;
  if (!accessKey) {
    throw new Error("UNSPLASH_ACCESS_KEY is not configured on the server");
  }

  const url = `${UNSPLASH_SEARCH_URL}?query=${encodeURIComponent(destination)}&per_page=1&orientation=landscape`;

  const response = await withTimeout(
    fetch(url, { headers: { Authorization: `Client-ID ${accessKey}` } }),
    REQUEST_TIMEOUT_MS,
    "Image search took too long"
  );

  if (!response.ok) {
    throw new Error(`Unsplash API responded with status ${response.status}`);
  }

  const payload = await response.json();
  const photo = payload.results?.[0];
  if (!photo) return null;

  // Unsplash's API guidelines require visible attribution ("Photo by
  // [name] on Unsplash", linked to the photographer's profile) whenever
  // a photo is displayed — so we return that alongside the URL, and
  // DashboardHero renders it as a small credit line over the image.
  return {
    url: photo.urls.regular,
    photographer: photo.user.name,
    photographerUrl: photo.user.links.html,
  };
}

/*
  getDestinationImage(destination)
  ---------------------------------
  Returns a real photo for the destination, or `null` if Unsplash has
  no results at all, is unreachable, times out, or
  UNSPLASH_ACCESS_KEY isn't configured. `null` is not an error — it's
  the signal for the frontend to show its own visual fallback (a CSS
  gradient, reusing the same technique as the Home page Hero) instead
  of a real photo. See frontend/src/components/Dashboard/DashboardHero.jsx.

  A NOTE ON "RELEVANCE" — a genuine limitation, not an oversight: we
  tried filtering results by checking whether the photo's own metadata
  (alt text/description/tags) mentions the destination, to catch
  cases where Unsplash's fuzzy search returns something unrelated.
  Testing that against real destinations broke it: Unsplash contributors
  don't reliably tag or caption photos with the place name (a real,
  correct photo of Kalaburagi was captioned "Wedding pose" with no
  location mentioned at all), so the check rejected legitimate photos
  of smaller/lesser-known destinations far more often than it caught
  actual mismatches. Total-result-count was tried too and is equally
  unreliable — a real but obscure destination can have FEWER total
  matches than a nonsense string. Verifying a photo actually depicts a
  destination would require real image-understanding (a vision model),
  which is out of scope here. So: we trust Unsplash's own top-ranked
  result for the destination-specific query as-is, and only fall back
  to the gradient for genuine technical failures (no results, no key,
  network error, timeout) — not an attempt to second-guess relevance
  that testing showed does more harm than good.

  Deliberately NOT retrying with a generic "travel landscape" query
  when the destination-specific search comes up EMPTY, though — a
  generic stock photo of some unrelated place would be a misleading
  "incorrect image" for this destination, which is worse than an
  honest gradient.

  Every result (including `null`) is cached per destination so the
  same place never triggers a second Unsplash call for the life of
  this server process.
*/
export async function getDestinationImage(destination) {
  const cacheKey = normalizeKey(destination);
  if (imageCache.has(cacheKey)) {
    return imageCache.get(cacheKey);
  }

  let result = null;
  try {
    result = await searchUnsplash(destination);
  } catch (error) {
    console.error("[getDestinationImage] Unsplash request failed:", error.message);
    result = null;
  }

  imageCache.set(cacheKey, result);
  return result;
}
