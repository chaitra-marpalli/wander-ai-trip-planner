import { getGeminiClient, GEMINI_MODEL_NAME } from "./geminiClient.js";
import { withTimeout } from "../utils/withTimeout.js";
import { LOCATION_RESPONSE_SCHEMA } from "../data/locationSchema.js";

// This is a quick classification call, not a full generation — it
// should come back fast, so it gets a much shorter timeout budget
// than the main trip-generation call.
const REQUEST_TIMEOUT_MS = 10000;

// Caches destination -> { country, currency } for the life of the
// server process. Two different users typing "Goa", or the same user
// re-opening the wizard, never trigger a second Gemini call for a
// destination we've already classified.
const detectionCache = new Map();

function normalizeDestination(destination) {
  return destination.trim().toLowerCase();
}

/*
  detectDestinationCountry(destination)
  --------------------------------------
  Figures out which country a free-text destination is in, using
  Gemini's own world knowledge, and maps that to a currency for the
  wizard's Budget step ("India" -> INR, everything else -> USD).

  Why Gemini instead of a geocoding API? A free geocoding API
  (Open-Meteo) was tried first and FAILED on the brief's own example —
  it resolved "Goa" to Genoa, Italy, and never surfaced Goa, India at
  all in its results. Gemini, already the app's core AI dependency,
  correctly classifies well-known destinations, alternate/older city
  names (e.g. "Gulbarga" for Kalaburagi), and doesn't require a second
  API key.
*/
export async function detectDestinationCountry(destination) {
  const cacheKey = normalizeDestination(destination);
  if (detectionCache.has(cacheKey)) {
    return detectionCache.get(cacheKey);
  }

  const client = getGeminiClient();

  const response = await withTimeout(
    client.models.generateContent({
      model: GEMINI_MODEL_NAME,
      contents: `What country is the travel destination "${destination}" located in? If the name could refer to multiple places, pick the most well-known one for tourism.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: LOCATION_RESPONSE_SCHEMA,
      },
    }),
    REQUEST_TIMEOUT_MS,
    "Location detection took too long"
  );

  const rawText = response.text;
  if (!rawText) {
    throw new Error("Location detection returned an empty response");
  }

  const parsed = JSON.parse(rawText);
  const result = {
    country: parsed.country,
    currency: parsed.isIndia ? "INR" : "USD",
  };

  detectionCache.set(cacheKey, result);
  return result;
}
