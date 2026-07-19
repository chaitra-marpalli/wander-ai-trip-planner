import { useState } from "react";
import SavedPlaceCard from "../../components/MyPlaces/SavedPlaceCard";
import EmptyState from "../../components/EmptyState/EmptyState";
import { getSavedPlaces, removePlace, toggleVisited } from "../../utils/savedPlacesStorage";
import "./MyPlaces.css";

function MyPlaces() {
  // Lazy initializer: reads LocalStorage exactly once, on first render.
  const [places, setPlaces] = useState(() => getSavedPlaces());

  // removePlace()/toggleVisited() both return the FULL updated array
  // (see utils/savedPlacesStorage.js), so we can set state directly
  // from their return value instead of re-reading LocalStorage.
  function handleRemove(placeId) {
    setPlaces(removePlace(placeId));
  }

  function handleToggleVisited(placeId) {
    setPlaces(toggleVisited(placeId));
  }

  if (places.length === 0) {
    return (
      <main className="page container">
        <EmptyState
          icon="🗺️"
          title="No saved places yet"
          message="Attractions you add from a trip's dashboard will show up here."
          actionLabel="Plan a Trip"
          actionTo="/"
        />
      </main>
    );
  }

  const visitedCount = places.filter((place) => place.visited).length;

  return (
    <main className="page container">
      <header className="my-places__header">
        <h1>My Places</h1>
        <p className="my-places__subtitle">
          {places.length} saved · {visitedCount} visited
        </p>
      </header>

      <div className="my-places__grid">
        {places.map((place) => (
          <SavedPlaceCard
            key={place.id}
            place={place}
            onRemove={handleRemove}
            onToggleVisited={handleToggleVisited}
          />
        ))}
      </div>
    </main>
  );
}

export default MyPlaces;
