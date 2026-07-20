import { isSupabaseConfigured } from "../services/supabaseClient";

/*
  withSupabaseFallback.js
  ------------------------
  Shared by every Supabase-backed storage module (savedPlacesStorage,
  tripHistoryStorage, searchHistoryStorage): try Supabase, and if it's
  not configured OR the call fails for any reason (network down, RLS
  rejection, project paused, etc.), silently use the LocalStorage
  implementation instead. This is a fallback, not a sync — it does not
  try to reconcile the two stores, it just keeps the feature working
  when Supabase isn't reachable, per the brief's "gracefully fall back
  to localStorage" requirement.
*/
export async function withSupabaseFallback(label, supabaseOperation, localOperation) {
  if (!isSupabaseConfigured) return localOperation();

  try {
    return await supabaseOperation();
  } catch (error) {
    console.warn(`[${label}] Supabase unavailable, using local storage instead:`, error.message);
    return localOperation();
  }
}
