import { useEffect, useState } from "react";
import SavedPlaceCard from "../../components/MyPlaces/SavedPlaceCard";
import EmptyState from "../../components/EmptyState/EmptyState";
import { getSavedPlaces, removePlace, toggleVisited } from "../../utils/savedPlacesStorage";
import "./MyPlaces.css";

function MyPlaces() {
  const [places, setPlaces] = useState([]);
  // Supabase's first load is a network round-trip, unlike the old
  // synchronous LocalStorage read — this just holds off rendering the
  // "No saved places yet" empty state until that first load actually
  // resolves, so it can't flash before the real list arrives.
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    getSavedPlaces().then((result) => {
      if (!isCancelled) {
        setPlaces(result);
        setHasLoaded(true);
      }
    });

    return () => {
      isCancelled = true;
    };
  }, []);

  // removePlace()/toggleVisited() both return the FULL updated array
  // (see utils/savedPlacesStorage.js), so we can set state directly
  // from their return value instead of re-reading storage.
  function handleRemove(placeId) {
    removePlace(placeId).then(setPlaces);
  }

  function handleToggleVisited(placeId) {
    toggleVisited(placeId).then(setPlaces);
  }

  if (!hasLoaded) {
    return <main className="page container" />;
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
