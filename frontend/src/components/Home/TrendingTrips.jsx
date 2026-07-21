import { useEffect, useRef, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import { TRENDING_TRIPS } from "../../data/trendingTrips";
import "./TrendingTrips.css";

/*
  TrendingTripCard — same fetch-and-fade-in photo idiom as
  DestinationScrollRow's cards, just a different footer layout (days
  badge over the photo, then a solid panel with title + traveller
  type + price instead of a text-over-gradient overlay).
*/
function TrendingTripCard({ trip }) {
  const [image, setImage] = useState(null);
  const [isPhotoVisible, setIsPhotoVisible] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    getDestinationImage(trip.destinationName).then((result) => {
      if (!isCancelled) setImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, [trip.destinationName]);

  const isLoadingImage = image === null;

  return (
    <article className="trip-card">
      <div className="trip-card__media-wrap">
        <div
          className={`trip-card__media ${isLoadingImage ? "trip-card__media--shimmer" : ""}`}
        >
          {image?.url && (
            <img
              src={image.url}
              alt=""
              className={`trip-card__photo ${
                isPhotoVisible ? "trip-card__photo--visible" : ""
              }`}
              decoding="async"
              loading="lazy"
              onLoad={() => setIsPhotoVisible(true)}
            />
          )}
        </div>
        <span className="trip-card__days">{trip.days} Days</span>
      </div>

      <div className="trip-card__footer">
        <h3 className="trip-card__title">{trip.title}</h3>
        <div className="trip-card__meta">
          <span className="trip-card__traveller">
            <span aria-hidden="true">{trip.travellerIcon}</span> {trip.travellerLabel}
          </span>
          <span className="trip-card__price">
            <span aria-hidden="true">🏷️</span> {trip.price}
          </span>
        </div>
      </div>
    </article>
  );
}

function TrendingTrips() {
  const trackRef = useRef(null);

  function scrollByDirection(direction) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  }

  return (
    <div className="trending-trips">
      <div className="ott-landing__section-head">
        <h2 className="ott-landing__section-title">Trending Trips</h2>
        <div className="destination-row__nav">
          <span className="destination-row__view-all">View all</span>
          <button
            type="button"
            className="destination-row__nav-btn"
            onClick={() => scrollByDirection(-1)}
            aria-label="Scroll Trending Trips left"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            className="destination-row__nav-btn"
            onClick={() => scrollByDirection(1)}
            aria-label="Scroll Trending Trips right"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="trending-trips__track" ref={trackRef}>
        {TRENDING_TRIPS.map((trip) => (
          <TrendingTripCard key={trip.id} trip={trip} />
        ))}
      </div>
    </div>
  );
}

export default TrendingTrips;
