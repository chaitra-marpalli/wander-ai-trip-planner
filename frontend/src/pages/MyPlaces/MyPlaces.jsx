import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import SavedTripCard from "../../components/MyPlaces/SavedTripCard";
import SavedPlaceCard from "../../components/MyPlaces/SavedPlaceCard";
import EmptyState from "../../components/EmptyState/EmptyState";
import { getDestinationImage } from "../../services/imageService";
import { getTripHistory, removeTripFromHistory } from "../../utils/tripHistoryStorage";
import { getSavedPlaces, removePlace, toggleVisited } from "../../utils/savedPlacesStorage";
import "./MyPlaces.css";

/*
  MyPlaces.jsx — two tabs sharing one page:
  - "Saved Trips" (default): full generated itineraries from
    tripHistoryStorage. "View Itinerary" reopens one in the Dashboard
    via Home.jsx's viewSavedTrip (router navigation state, same
    pattern as the Navbar's "Plan a Trip" button) — no new Gemini call.
  - "Saved Places": individually bookmarked attractions (the feature
    that lived at this route before) — kept intact under its own tab
    rather than removed, since it's still a real, working feature.
*/
function MyPlaces() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("trips");

  const [heroImage, setHeroImage] = useState(null);
  const [isHeroPhotoVisible, setIsHeroPhotoVisible] = useState(false);

  // ---------- Saved Trips ----------
  const [trips, setTrips] = useState([]);
  const [hasLoadedTrips, setHasLoadedTrips] = useState(false);
  const [tripSearchQuery, setTripSearchQuery] = useState("");
  const [tripDestinationFilter, setTripDestinationFilter] = useState("all");

  // ---------- Saved Places ----------
  const [places, setPlaces] = useState([]);
  const [hasLoadedPlaces, setHasLoadedPlaces] = useState(false);
  const [placeSearchQuery, setPlaceSearchQuery] = useState("");
  const [placeDestinationFilter, setPlaceDestinationFilter] = useState("all");
  const [placeStatusFilter, setPlaceStatusFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");

  useEffect(() => {
    let isCancelled = false;
    getDestinationImage("hot air balloons sunset mountains scenic").then((result) => {
      if (!isCancelled) setHeroImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;
    getTripHistory().then((result) => {
      if (!isCancelled) {
        setTrips(result);
        setHasLoadedTrips(true);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  useEffect(() => {
    let isCancelled = false;
    getSavedPlaces().then((result) => {
      if (!isCancelled) {
        setPlaces(result);
        setHasLoadedPlaces(true);
      }
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  function handleViewTrip(trip) {
    navigate("/", { state: { viewTripData: trip.tripData } });
  }

  function handleRemoveTrip(tripId) {
    removeTripFromHistory(tripId).then(setTrips);
  }

  // removePlace()/toggleVisited() both return the FULL updated array
  // (see utils/savedPlacesStorage.js), so we can set state directly
  // from their return value instead of re-reading storage.
  function handleRemovePlace(placeId) {
    removePlace(placeId).then(setPlaces);
  }

  function handleTogglePlaceVisited(placeId) {
    toggleVisited(placeId).then(setPlaces);
  }

  const tripDestinations = useMemo(
    () => [...new Set(trips.map((trip) => trip.destination))].sort(),
    [trips]
  );

  const filteredTrips = useMemo(() => {
    const query = tripSearchQuery.trim().toLowerCase();
    return trips.filter((trip) => {
      const matchesSearch = !query || trip.destination.toLowerCase().includes(query);
      const matchesDestination =
        tripDestinationFilter === "all" || trip.destination === tripDestinationFilter;
      return matchesSearch && matchesDestination;
    });
  }, [trips, tripSearchQuery, tripDestinationFilter]);

  const placeDestinations = useMemo(
    () => [...new Set(places.map((place) => place.destination))].sort(),
    [places]
  );

  const filteredPlaces = useMemo(() => {
    const query = placeSearchQuery.trim().toLowerCase();
    return places.filter((place) => {
      const matchesSearch =
        !query ||
        place.name.toLowerCase().includes(query) ||
        place.destination.toLowerCase().includes(query);
      const matchesDestination =
        placeDestinationFilter === "all" || place.destination === placeDestinationFilter;
      const matchesStatus =
        placeStatusFilter === "all" ||
        (placeStatusFilter === "visited" ? place.visited : !place.visited);
      return matchesSearch && matchesDestination && matchesStatus;
    });
  }, [places, placeSearchQuery, placeDestinationFilter, placeStatusFilter]);

  const hasLoaded = activeTab === "trips" ? hasLoadedTrips : hasLoadedPlaces;
  const isLoadingHeroImage = heroImage === null;

  return (
    <main className="ott-landing my-places-page">
      <section className="my-places-hero">
        <div
          className={`my-places-hero__bg ${isLoadingHeroImage ? "my-places-hero__bg--shimmer" : ""}`}
          aria-hidden="true"
        />
        {heroImage?.url && (
          <img
            src={heroImage.url}
            alt=""
            className={`my-places-hero__photo ${
              isHeroPhotoVisible ? "my-places-hero__photo--visible" : ""
            }`}
            decoding="async"
            onLoad={() => setIsHeroPhotoVisible(true)}
          />
        )}
        <div className="my-places-hero__scrim" aria-hidden="true" />

        <div className="my-places-hero__content container">
          <span className="my-places-hero__eyebrow">♥ My Places</span>
          <h1 className="my-places-hero__heading">My Places</h1>
          <p className="my-places-hero__subtitle">
            {activeTab === "trips"
              ? `${trips.length} saved trip${trips.length === 1 ? "" : "s"}`
              : `${places.length} saved place${places.length === 1 ? "" : "s"}`}
          </p>

          <div className="my-places-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "trips"}
              className={
                activeTab === "trips" ? "my-places-tab my-places-tab--active" : "my-places-tab"
              }
              onClick={() => setActiveTab("trips")}
            >
              Saved Trips
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "places"}
              className={
                activeTab === "places" ? "my-places-tab my-places-tab--active" : "my-places-tab"
              }
              onClick={() => setActiveTab("places")}
            >
              Saved Places
            </button>
          </div>

          {activeTab === "trips" && trips.length > 0 && (
            <div className="my-places-toolbar">
              <div className="my-places-toolbar__search">
                <span aria-hidden="true">🔍</span>
                <input
                  type="text"
                  placeholder="Search your trips..."
                  value={tripSearchQuery}
                  onChange={(event) => setTripSearchQuery(event.target.value)}
                  aria-label="Search your trips"
                />
              </div>

              <select
                className="my-places-toolbar__select"
                value={tripDestinationFilter}
                onChange={(event) => setTripDestinationFilter(event.target.value)}
                aria-label="Filter by destination"
              >
                <option value="all">All Destinations</option>
                {tripDestinations.map((destination) => (
                  <option key={destination} value={destination}>
                    {destination}
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeTab === "places" && places.length > 0 && (
            <div className="my-places-toolbar">
              <div className="my-places-toolbar__search">
                <span aria-hidden="true">🔍</span>
                <input
                  type="text"
                  placeholder="Search your places..."
                  value={placeSearchQuery}
                  onChange={(event) => setPlaceSearchQuery(event.target.value)}
                  aria-label="Search your places"
                />
              </div>

              <select
                className="my-places-toolbar__select"
                value={placeDestinationFilter}
                onChange={(event) => setPlaceDestinationFilter(event.target.value)}
                aria-label="Filter by destination"
              >
                <option value="all">All Destinations</option>
                {placeDestinations.map((destination) => (
                  <option key={destination} value={destination}>
                    {destination}
                  </option>
                ))}
              </select>

              <select
                className="my-places-toolbar__select"
                value={placeStatusFilter}
                onChange={(event) => setPlaceStatusFilter(event.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All Status</option>
                <option value="visited">Visited</option>
                <option value="not-visited">Not Visited</option>
              </select>

              <div className="my-places-toolbar__view">
                <button
                  type="button"
                  className={
                    viewMode === "grid"
                      ? "my-places-toolbar__view-btn my-places-toolbar__view-btn--active"
                      : "my-places-toolbar__view-btn"
                  }
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                >
                  ▦
                </button>
                <button
                  type="button"
                  className={
                    viewMode === "list"
                      ? "my-places-toolbar__view-btn my-places-toolbar__view-btn--active"
                      : "my-places-toolbar__view-btn"
                  }
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                >
                  ☰
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="container my-places-results">
        {!hasLoaded ? null : activeTab === "trips" ? (
          trips.length === 0 ? (
            <EmptyState
              icon="🧳"
              title="No trips saved yet"
              message="Every trip you generate is saved here automatically — plan one to get started."
              actionLabel="Plan a Trip"
              actionTo="/"
            />
          ) : filteredTrips.length === 0 ? (
            <p className="my-places-results__empty">No trips match your search or filters.</p>
          ) : (
            <div className="my-places__grid">
              {filteredTrips.map((trip) => (
                <SavedTripCard
                  key={trip.id}
                  trip={trip}
                  onView={handleViewTrip}
                  onRemove={handleRemoveTrip}
                />
              ))}
            </div>
          )
        ) : places.length === 0 ? (
          <EmptyState
            icon="🗺️"
            title="No places saved yet"
            message="Attractions you add from a trip's dashboard will show up here."
            actionLabel="Plan a Trip"
            actionTo="/"
          />
        ) : filteredPlaces.length === 0 ? (
          <p className="my-places-results__empty">No places match your search or filters.</p>
        ) : (
          <div
            className={
              viewMode === "grid" ? "my-places__grid" : "my-places__grid my-places__grid--list"
            }
          >
            {filteredPlaces.map((place) => (
              <SavedPlaceCard
                key={place.id}
                place={place}
                onRemove={handleRemovePlace}
                onToggleVisited={handleTogglePlaceVisited}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default MyPlaces;
