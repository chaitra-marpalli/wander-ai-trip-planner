const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// destination (normalized) -> { country, currency }. A session-level
// cache so typing the same destination twice (or two different wizard
// sessions in the same tab) never re-triggers the backend/Gemini call.
const detectionCache = new Map();

function normalizeKey(destination) {
  return destination.trim().toLowerCase();
}

/*
  detectDestinationCurrency(destination)
  ----------------------------------------
  Asks the backend which country a destination is in, and returns the
  currency the wizard's Budget step should use ("INR" or "USD"). Never
  throws — currency detection is a nice-to-have, not something that
  should ever block the wizard, so any failure quietly resolves to the
  USD default instead of surfacing an error the caller has to handle.
*/
export async function detectDestinationCurrency(destination) {
  const cacheKey = normalizeKey(destination);
  if (detectionCache.has(cacheKey)) {
    return detectionCache.get(cacheKey);
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/location/detect?destination=${encodeURIComponent(destination)}`
    );
    const payload = await response.json();
    const result = payload?.data?.currency === "INR" ? "INR" : "USD";

    detectionCache.set(cacheKey, result);
    return result;
  } catch {
    // Network failure, backend down, etc. — default to USD rather than
    // blocking wizard progress on a non-essential feature.
    return "USD";
  }
}
