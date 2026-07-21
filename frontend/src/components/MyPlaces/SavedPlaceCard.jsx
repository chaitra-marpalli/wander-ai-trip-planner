import { useEffect, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import "./SavedPlaceCard.css";

/*
  SavedPlaceCard.jsx — one saved attraction, with the two real actions
  this feature has (Remove, Mark/Unmark Visited) plus a genuine third
  one: "Open in Maps", the same keyless Google Maps search-link idiom
  DashboardHero.jsx already uses (no API key, no backend, just a
  public deep-link URL).

  This component doesn't touch storage itself — it just calls
  `onRemove(place.id)` / `onToggleVisited(place.id)`. The MyPlaces page
  (the parent) owns the actual storage calls and state update, keeping
  this component purely presentational and easy to reuse or test.
*/
function SavedPlaceCard({ place, onRemove, onToggleVisited }) {
  const [image, setImage] = useState(null);
  const [isPhotoVisible, setIsPhotoVisible] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    getDestinationImage(`${place.name} ${place.destination}`).then((result) => {
      if (!isCancelled) setImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, [place.name, place.destination]);

  const isLoadingImage = image === null;
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${place.name} ${place.destination}`
  )}`;

  return (
    <article className="saved-place-card">
      <div
        className={`saved-place-card__media ${
          isLoadingImage ? "saved-place-card__media--shimmer" : ""
        }`}
      >
        {image?.url && (
          <img
            src={image.url}
            alt=""
            className={`saved-place-card__photo ${
              isPhotoVisible ? "saved-place-card__photo--visible" : ""
            }`}
            decoding="async"
            loading="lazy"
            onLoad={() => setIsPhotoVisible(true)}
          />
        )}
        <div className="saved-place-card__scrim" aria-hidden="true" />

        {place.category && <span className="saved-place-card__category-badge">{place.category}</span>}
        <span className="saved-place-card__saved-icon" aria-hidden="true">
          ♥
        </span>

        <div className="saved-place-card__info">
          <h3 className="saved-place-card__name">{place.name}</h3>
          <p className="saved-place-card__destination">📍 {place.destination}</p>
        </div>
      </div>

      <div className="saved-place-card__body">
        <span
          className={
            place.visited
              ? "saved-place-card__status saved-place-card__status--visited"
              : "saved-place-card__status"
          }
        >
          {place.visited ? "✓ Visited" : "Not visited yet"}
        </span>

        <p className="saved-place-card__description">{place.description}</p>

        <div className="saved-place-card__actions">
          <a
            className="saved-place-card__action saved-place-card__action--primary"
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            📍 Open in Maps
          </a>
          <button
            type="button"
            className="saved-place-card__action-icon"
            onClick={() => onToggleVisited(place.id)}
            aria-label={place.visited ? "Unmark visited" : "Mark visited"}
            title={place.visited ? "Unmark visited" : "Mark visited"}
          >
            {place.visited ? "↺" : "✓"}
          </button>
          <button
            type="button"
            className="saved-place-card__action-icon saved-place-card__action-icon--danger"
            onClick={() => onRemove(place.id)}
            aria-label="Remove"
            title="Remove"
          >
            🗑
          </button>
        </div>
      </div>
    </article>
  );
}

export default SavedPlaceCard;
