import { useEffect, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import { formatRelativeTime } from "../../utils/formatRelativeTime";
import "./SavedTripCard.css";

/*
  SavedTripCard.jsx — one entry from tripHistoryStorage (a previously
  generated trip). Every field shown is real: destination, day count,
  and estimated budget all come straight from the saved trip data;
  there's no stored travel date or traveller count to show a calendar
  range or headcount, so "Generated {relative time} ago" (from the
  real createdAt timestamp) stands in for that instead of a fabricated
  date.

  "View Itinerary" reopens the FULL saved itinerary in the Dashboard
  via onView (see MyPlaces.jsx → Home.jsx's viewSavedTrip) — no new
  Gemini call, since we already have the complete tripData.
*/
function SavedTripCard({ trip, onView, onRemove }) {
  const [image, setImage] = useState(null);
  const [isPhotoVisible, setIsPhotoVisible] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    getDestinationImage(trip.destination).then((result) => {
      if (!isCancelled) setImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, [trip.destination]);

  const isLoadingImage = image === null;
  const overview = trip.tripData?.overview;
  const estimatedBudget = trip.tripData?.estimatedBudget;

  return (
    <article className="saved-trip-card">
      <div
        className={`saved-trip-card__media ${
          isLoadingImage ? "saved-trip-card__media--shimmer" : ""
        }`}
      >
        {image?.url && (
          <img
            src={image.url}
            alt=""
            className={`saved-trip-card__photo ${
              isPhotoVisible ? "saved-trip-card__photo--visible" : ""
            }`}
            decoding="async"
            loading="lazy"
            onLoad={() => setIsPhotoVisible(true)}
          />
        )}
        <div className="saved-trip-card__scrim" aria-hidden="true" />

        {trip.days ? <span className="saved-trip-card__days">{trip.days} Days</span> : null}

        <div className="saved-trip-card__info">
          <h3 className="saved-trip-card__name">{trip.destination}</h3>
          <p className="saved-trip-card__generated">
            Generated {formatRelativeTime(trip.createdAt)}
          </p>
        </div>
      </div>

      <div className="saved-trip-card__body">
        {overview && <p className="saved-trip-card__overview">{overview}</p>}

        {estimatedBudget && (
          <div className="saved-trip-card__budget">
            <span className="saved-trip-card__budget-label">Estimated Budget</span>
            <span className="saved-trip-card__budget-value">{estimatedBudget}</span>
          </div>
        )}

        <div className="saved-trip-card__actions">
          <button
            type="button"
            className="saved-trip-card__action saved-trip-card__action--primary"
            onClick={() => onView(trip)}
          >
            View Itinerary →
          </button>
          <button
            type="button"
            className="saved-trip-card__action-icon"
            onClick={() => onRemove(trip.id)}
            aria-label="Remove trip"
            title="Remove trip"
          >
            🗑
          </button>
        </div>
      </div>
    </article>
  );
}

export default SavedTripCard;
