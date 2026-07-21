/*
  tripHistoryStorage.js
  ----------------------
  Logs every successfully generated trip plan (see
  hooks/useTripPlanner.js), backed by Supabase when configured and
  reachable, falling back to LocalStorage otherwise. Read by the
  My Places page's "Saved Trips" tab, which lets a past trip's full
  itinerary be reopened (via useTripPlanner's viewSavedTrip) without
  spending another Gemini call, and removed via removeTripFromHistory.
*/

import { supabase, getAnonymousUserId } from "../services/supabaseClient";
import { withSupabaseFallback } from "./withSupabaseFallback";

const STORAGE_KEY = "wander-trip-history";
const TABLE = "trip_history";

// LocalStorage has no realistic size limit concerns here, but a full
// trip plan (hotels/restaurants/attractions/itinerary/tips) is a few
// KB each — capping keeps a long-lived browser from growing this
// unbounded.
const MAX_LOCAL_ENTRIES = 20;

function readLocalHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalHistory(entries) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function localSaveTrip(tripData) {
  const entries = readLocalHistory();
  const entry = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    destination: tripData?.destination ?? "Unknown destination",
    days: (tripData?.itinerary ?? []).length || null,
    tripData,
    createdAt: new Date().toISOString(),
  };

  const updated = [entry, ...entries].slice(0, MAX_LOCAL_ENTRIES);
  writeLocalHistory(updated);
  return updated;
}

function localGetTripHistory() {
  return readLocalHistory();
}

function localRemoveTrip(id) {
  const updated = readLocalHistory().filter((entry) => entry.id !== id);
  writeLocalHistory(updated);
  return updated;
}

async function supabaseSaveTrip(tripData) {
  const userId = await getAnonymousUserId();
  const { error } = await supabase.from(TABLE).insert({
    user_id: userId,
    destination: tripData?.destination ?? "Unknown destination",
    days: (tripData?.itinerary ?? []).length || null,
    trip_data: tripData,
  });

  if (error) throw error;
  return supabaseGetTripHistory();
}

async function supabaseGetTripHistory() {
  const userId = await getAnonymousUserId();
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) throw error;
  return data.map((row) => ({
    id: row.id,
    destination: row.destination,
    days: row.days,
    tripData: row.trip_data,
    createdAt: row.created_at,
  }));
}

async function supabaseRemoveTrip(id) {
  const userId = await getAnonymousUserId();
  const { error } = await supabase.from(TABLE).delete().eq("id", id).eq("user_id", userId);
  if (error) throw error;
  return supabaseGetTripHistory();
}

export function saveTripToHistory(tripData) {
  return withSupabaseFallback(
    "tripHistory",
    () => supabaseSaveTrip(tripData),
    () => localSaveTrip(tripData),
  );
}

export function getTripHistory() {
  return withSupabaseFallback("tripHistory", supabaseGetTripHistory, localGetTripHistory);
}

export function removeTripFromHistory(id) {
  return withSupabaseFallback(
    "tripHistory",
    () => supabaseRemoveTrip(id),
    () => localRemoveTrip(id),
  );
}
