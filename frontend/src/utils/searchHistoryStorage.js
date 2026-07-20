/*
  searchHistoryStorage.js
  ------------------------
  Logs every Trip Wizard submission (see hooks/useTripPlanner.js) —
  i.e. every "search", whether or not it goes on to succeed — backed
  by Supabase when configured and reachable, falling back to
  LocalStorage otherwise. Write-only from the app's current UI's point
  of view; no "Search History" page exists yet.
*/

import { supabase, getAnonymousUserId } from "../services/supabaseClient";
import { withSupabaseFallback } from "./withSupabaseFallback";

const STORAGE_KEY = "wander-search-history";
const TABLE = "search_history";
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

function toEntry(answers) {
  return {
    destination: answers?.destination ?? "",
    days: answers?.days ?? null,
    travellers: answers?.travellers ?? null,
    budget: answers?.budget ?? "",
    travelStyle: answers?.travelStyle ?? "",
    interests: answers?.interests ?? [],
    stayPreference: answers?.stayPreference ?? "",
    currency: answers?.currency ?? "",
  };
}

function localSaveSearch(answers) {
  const entries = readLocalHistory();
  const entry = {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    ...toEntry(answers),
    createdAt: new Date().toISOString(),
  };

  const updated = [entry, ...entries].slice(0, MAX_LOCAL_ENTRIES);
  writeLocalHistory(updated);
  return updated;
}

function localGetSearchHistory() {
  return readLocalHistory();
}

async function supabaseSaveSearch(answers) {
  const userId = await getAnonymousUserId();
  const entry = toEntry(answers);
  const { error } = await supabase.from(TABLE).insert({
    user_id: userId,
    destination: entry.destination,
    days: entry.days,
    travellers: entry.travellers,
    budget: entry.budget,
    travel_style: entry.travelStyle,
    interests: entry.interests,
    stay_preference: entry.stayPreference,
    currency: entry.currency,
  });

  if (error) throw error;
  return supabaseGetSearchHistory();
}

async function supabaseGetSearchHistory() {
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
    travellers: row.travellers,
    budget: row.budget,
    travelStyle: row.travel_style,
    interests: row.interests,
    stayPreference: row.stay_preference,
    currency: row.currency,
    createdAt: row.created_at,
  }));
}

export function saveSearchToHistory(answers) {
  return withSupabaseFallback(
    "searchHistory",
    () => supabaseSaveSearch(answers),
    () => localSaveSearch(answers),
  );
}

export function getSearchHistory() {
  return withSupabaseFallback("searchHistory", supabaseGetSearchHistory, localGetSearchHistory);
}
