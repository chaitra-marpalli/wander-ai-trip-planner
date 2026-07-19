/*
  savedPlacesStorage.js
  ---------------------
  All reads/writes to the "saved places" LocalStorage key live here, in
  one place, instead of scattered across whichever component happens to
  need them. Both the Dashboard's "Add to My Places" button (Phase 5)
  and the My Places page (Phase 6) import these same functions, so
  there's exactly one definition of what a "saved place" looks like and
  exactly one place that knows the storage key's name.

  This is plain JavaScript, not a React hook — LocalStorage itself isn't
  "reactive" (writing to it doesn't automatically re-render anything),
  so each component that uses these functions is responsible for storing
  the result in its own React state afterward.
*/

const STORAGE_KEY = "wander-saved-places";

// Builds a stable, unique id from destination + attraction name, so
// saving the same attraction twice (e.g. from two different trips to
// the same city) doesn't create duplicate entries.
function makePlaceId(destination, name) {
  return `${destination}::${name}`.toLowerCase().trim().replace(/\s+/g, "-");
}

// Reads the full saved-places array. Wrapped in try/catch because
// localStorage can theoretically contain corrupted or hand-edited JSON
// (or be unavailable in some browser privacy modes) — we never want a
// bad storage value to crash the app, just fall back to an empty list.
function readAllPlaces() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeAllPlaces(places) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
}

export function getSavedPlaces() {
  return readAllPlaces();
}

export function isPlaceSaved(destination, name) {
  const id = makePlaceId(destination, name);
  return readAllPlaces().some((place) => place.id === id);
}

// Adds a place if it isn't already saved. Returns the updated list so
// the calling component can immediately update its own state without a
// second read.
export function savePlace({ destination, name, description, category }) {
  const places = readAllPlaces();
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
  writeAllPlaces(updatedPlaces);
  return updatedPlaces;
}

export function removePlace(id) {
  const updatedPlaces = readAllPlaces().filter((place) => place.id !== id);
  writeAllPlaces(updatedPlaces);
  return updatedPlaces;
}

export function toggleVisited(id) {
  const updatedPlaces = readAllPlaces().map((place) =>
    place.id === id ? { ...place, visited: !place.visited } : place
  );
  writeAllPlaces(updatedPlaces);
  return updatedPlaces;
}
