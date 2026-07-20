/*
  savedPlacesStorage.js
  ---------------------
  All reads/writes for "saved places" (the My Places page), backed by
  Supabase when it's configured and reachable, falling back to
  LocalStorage otherwise (see withSupabaseFallback.js). Both the
  Dashboard's "Add to My Places" button and the My Places page import
  these same functions, so there's exactly one definition of what a
  "saved place" looks like.

  Every exported function is now async (Supabase is a network call),
  so callers must await/`.then()` — see AttractionCard.jsx and
  MyPlaces.jsx for the useEffect-based pattern this requires.

  NOTE: Supabase and LocalStorage are two independent stores, not one
  synced store. If a save happens via Supabase but a later remove
  falls back to LocalStorage (because Supabase became unreachable in
  between), that removal won't find the Supabase-created row — this
  matches "gracefully degrade when Supabase is down", not "keep both
  stores perfectly consistent across flaky network conditions".
*/

import { supabase, getAnonymousUserId } from "../services/supabaseClient";
import { withSupabaseFallback } from "./withSupabaseFallback";

const STORAGE_KEY = "wander-saved-places";
const TABLE = "saved_places";

// Builds a stable, unique id from destination + attraction name, so
// saving the same attraction twice (e.g. from two different trips to
// the same city) doesn't create duplicate entries.
function makePlaceId(destination, name) {
  return `${destination}::${name}`.toLowerCase().trim().replace(/\s+/g, "-");
}

// ---------------------------------------------------------------
// LocalStorage backend
// ---------------------------------------------------------------

// Wrapped in try/catch because LocalStorage can theoretically contain
// corrupted or hand-edited JSON (or be unavailable in some browser
// privacy modes) — we never want a bad storage value to crash the app,
// just fall back to an empty list.
function readLocalPlaces() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalPlaces(places) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
}

function localGetSavedPlaces() {
  return readLocalPlaces();
}

function localIsPlaceSaved(destination, name) {
  const id = makePlaceId(destination, name);
  return readLocalPlaces().some((place) => place.id === id);
}

function localSavePlace({ destination, name, description, category }) {
  const places = readLocalPlaces();
  const id = makePlaceId(destination, name);

  if (places.some((place) => place.id === id)) {
    return places; // already saved — do nothing, no duplicates
  }

  const newPlace = {
    id,
    destination,
    name,
    description,
    category,
    visited: false,
    savedAt: new Date().toISOString(),
  };

  const updatedPlaces = [...places, newPlace];
  writeLocalPlaces(updatedPlaces);
  return updatedPlaces;
}

function localRemovePlace(id) {
  const updatedPlaces = readLocalPlaces().filter((place) => place.id !== id);
  writeLocalPlaces(updatedPlaces);
  return updatedPlaces;
}

function localToggleVisited(id) {
  const updatedPlaces = readLocalPlaces().map((place) =>
    place.id === id ? { ...place, visited: !place.visited } : place,
  );
  writeLocalPlaces(updatedPlaces);
  return updatedPlaces;
}

// ---------------------------------------------------------------
// Supabase backend
// ---------------------------------------------------------------

function mapRow(row) {
  return {
    id: row.id,
    destination: row.destination,
    name: row.name,
    description: row.description,
    category: row.category,
    visited: row.visited,
    savedAt: row.created_at,
  };
}

async function supabaseGetSavedPlaces() {
  const userId = await getAnonymousUserId();
  const { data, error } = await supabase
    .from(TABLE)
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data.map(mapRow);
}

async function supabaseIsPlaceSaved(destination, name) {
  const userId = await getAnonymousUserId();
  const { data, error } = await supabase
    .from(TABLE)
    .select("id")
    .eq("user_id", userId)
    .eq("place_key", makePlaceId(destination, name))
    .maybeSingle();

  if (error) throw error;
  return Boolean(data);
}

async function supabaseSavePlace({ destination, name, description, category }) {
  const userId = await getAnonymousUserId();
  const { error } = await supabase.from(TABLE).insert({
    user_id: userId,
    place_key: makePlaceId(destination, name),
    destination,
    name,
    description,
    category,
  });

  // Postgres unique-violation (23505) just means it was already saved
  // — that's success, not a failure to fall back from.
  if (error && error.code !== "23505") throw error;
  return supabaseGetSavedPlaces();
}

async function supabaseRemovePlace(id) {
  const userId = await getAnonymousUserId();
  const { error } = await supabase.from(TABLE).delete().eq("id", id).eq("user_id", userId);
  if (error) throw error;
  return supabaseGetSavedPlaces();
}

async function supabaseToggleVisited(id) {
  const userId = await getAnonymousUserId();
  const places = await supabaseGetSavedPlaces();
  const place = places.find((candidate) => candidate.id === id);
  if (!place) return places;

  const { error } = await supabase
    .from(TABLE)
    .update({ visited: !place.visited })
    .eq("id", id)
    .eq("user_id", userId);

  if (error) throw error;
  return supabaseGetSavedPlaces();
}

// ---------------------------------------------------------------
// Public API — Supabase first, LocalStorage fallback
// ---------------------------------------------------------------

export function getSavedPlaces() {
  return withSupabaseFallback("savedPlaces", supabaseGetSavedPlaces, localGetSavedPlaces);
}

export function isPlaceSaved(destination, name) {
  return withSupabaseFallback(
    "savedPlaces",
    () => supabaseIsPlaceSaved(destination, name),
    () => localIsPlaceSaved(destination, name),
  );
}

export function savePlace(place) {
  return withSupabaseFallback(
    "savedPlaces",
    () => supabaseSavePlace(place),
    () => localSavePlace(place),
  );
}

export function removePlace(id) {
  return withSupabaseFallback(
    "savedPlaces",
    () => supabaseRemovePlace(id),
    () => localRemovePlace(id),
  );
}

export function toggleVisited(id) {
  return withSupabaseFallback(
    "savedPlaces",
    () => supabaseToggleVisited(id),
    () => localToggleVisited(id),
  );
}
