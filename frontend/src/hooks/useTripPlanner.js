import { useCallback, useRef, useState } from "react";
import { saveSearchToHistory } from "../utils/searchHistoryStorage";
import { saveTripToHistory } from "../utils/tripHistoryStorage";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// If the backend itself hangs (not just Gemini being slow — the backend
// already times out its OWN Gemini call after 25s), give it a little
// longer than that before giving up on our end too. Set generously
// high because free-tier hosts like Render spin the server down after
// inactivity — the FIRST request after a period of no traffic can take
// 30-60s just for the container to wake up, before Gemini is even
// called. A short timeout here would misreport that normal cold start
// as a failure.
const CLIENT_TIMEOUT_MS = 60000;

/*
  useTripPlanner()
  ----------------
  Owns the entire lifecycle of "generate a trip": idle -> loading ->
  success or error. Any component can call `generateTrip(answers)` and
  read back `status`/`tripData`/`error` to render the right UI.

  THE RACE CONDITION THIS SOLVES:
  Imagine a user submits the wizard, the request is in flight, and
  before it returns they somehow trigger ANOTHER generate call (e.g.
  clicking "Plan Another Trip" then quickly resubmitting). Without
  protection, whichever request happens to finish LAST wins — even if
  it was actually the OLDER, now-irrelevant request. This hook prevents
  that with an AbortController: starting a new request always aborts
  whatever was previously in flight, and any result from an aborted or
  superseded request is silently ignored instead of overwriting state.
*/
export function useTripPlanner() {
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [tripData, setTripData] = useState(null);
  const [error, setError] = useState(null);
  const [lastAnswers, setLastAnswers] = useState(null);

  // Always points at the AbortController for whichever request is
  // currently "the one that matters". A ref (not state) because
  // updating it must never itself trigger a re-render.
  const activeRequestRef = useRef(null);

  const generateTrip = useCallback(async (answers) => {
    // Cancel whatever was previously in flight — its eventual
    // resolution/rejection will be ignored (see the checks below).
    activeRequestRef.current?.abort();

    const controller = new AbortController();
    activeRequestRef.current = controller;

    const timeoutId = setTimeout(() => {
      controller.abort(new Error("The request took too long. Please try again."));
    }, CLIENT_TIMEOUT_MS);

    setStatus("loading");
    setError(null);
    setLastAnswers(answers);

    // Fire-and-forget: logging a search must never affect the trip
    // generation flow, so its own failure (Supabase down, etc.) is
    // swallowed here rather than surfaced as a trip-generation error.
    saveSearchToHistory(answers).catch(() => {});

    try {
      const response = await fetch(`${API_BASE_URL}/api/trip/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
        signal: controller.signal,
      });

      // The body might not even be valid JSON if something upstream
      // (a proxy, a crashed server) returned plain text/HTML instead.
      const payload = await response.json().catch(() => null);

      if (!payload) {
        throw new Error("The server sent back a response we couldn't understand.");
      }
      if (!response.ok) {
        throw new Error(payload.message || "Something went wrong generating your trip.");
      }

      // Only apply this result if NOTHING newer has started since —
      // this is the actual race-condition guard.
      if (activeRequestRef.current === controller) {
        setTripData(payload.data);
        setStatus("success");
        saveTripToHistory(payload.data).catch(() => {});
      }
    } catch (caughtError) {
      // If a newer request has already taken over, this one's outcome
      // (success OR failure) is stale and must be ignored completely.
      if (activeRequestRef.current !== controller) return;

      if (caughtError.name === "AbortError") {
        const reason = controller.signal.reason;
        setError(reason instanceof Error ? reason.message : "Request cancelled.");
      } else if (caughtError instanceof TypeError) {
        // fetch() rejects with a TypeError for network-level failures:
        // server unreachable, DNS failure, offline, blocked by CORS.
        setError("Could not connect to the server. Check your connection and try again.");
      } else {
        setError(caughtError.message);
      }
      setStatus("error");
    } finally {
      clearTimeout(timeoutId);
    }
  }, []);

  // Re-runs the exact same request that just failed, using the answers
  // we remembered from last time — powers the dashboard's Retry button.
  const retry = useCallback(() => {
    if (lastAnswers) generateTrip(lastAnswers);
  }, [lastAnswers, generateTrip]);

  // Returns to the initial state — powers "Plan Another Trip".
  const reset = useCallback(() => {
    activeRequestRef.current?.abort();
    activeRequestRef.current = null;
    setStatus("idle");
    setTripData(null);
    setError(null);
    setLastAnswers(null);
  }, []);

  // Loads a previously-generated trip (from tripHistoryStorage, via My
  // Places' "Saved Trips" tab) straight into the success state — no
  // API call, since we already have its full saved tripData. Cancels
  // any in-flight generateTrip() the same way reset() does, so an
  // old request can't clobber this with stale data a moment later.
  const viewSavedTrip = useCallback((savedTripData) => {
    activeRequestRef.current?.abort();
    activeRequestRef.current = null;
    setError(null);
    setTripData(savedTripData);
    setStatus("success");
  }, []);

  return { status, tripData, error, generateTrip, retry, reset, viewSavedTrip };
}
