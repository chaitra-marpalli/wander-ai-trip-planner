import { GoogleGenAI } from "@google/genai";

/*
  geminiClient.js
  ---------------
  Both geminiService.js (full trip generation) and locationService.js
  (quick country detection for currency) call the same Gemini account,
  so they share ONE lazily-created client and ONE "is the API key
  configured" check here, instead of each service duplicating it.
*/
let cachedClient = null;

export function getGeminiClient() {
  if (!cachedClient) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured on the server");
    }
    cachedClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return cachedClient;
}

// "gemini-flash-latest" is a Google-maintained alias that always points
// to the current recommended Flash-tier model, rather than a specific
// pinned version (e.g. "gemini-2.5-flash") that Google can later
// deprecate for new API keys, as confirmed while building this project.
export const GEMINI_MODEL_NAME = "gemini-flash-latest";
