import { useEffect, useRef, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import "./DestinationScrollRow.css";

/*
  DestinationCard — one poster-style card. Reuses the same
  getDestinationImage() fetch-and-fade-in idiom as DashboardHero.jsx /
  HeroCarousel.jsx: a gradient placeholder (also the final fallback if
  no photo is ever found) shown until the real photo's onLoad fires.
*/
function DestinationCard({ destination }) {
  const [image, setImage] = useState(null);
  const [isPhotoVisible, setIsPhotoVisible] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    getDestinationImage(destination.name).then((result) => {
      if (!isCancelled) setImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, [destination.name]);

  const isLoadingImage = image === null;

  return (
    <article className="destination-card">
      <div
        className={`destination-card__media ${
          isLoadingImage ? "destination-card__media--shimmer" : ""
        }`}
      >
        {image?.url && (
          <img
            src={image.url}
            alt={`${destination.name}, ${destination.country}`}
            className={`destination-card__photo ${
              isPhotoVisible ? "destination-card__photo--visible" : ""
            }`}
            decoding="async"
            loading="lazy"
            onLoad={() => setIsPhotoVisible(true)}
          />
        )}
      </div>
      <div className="destination-card__scrim" aria-hidden="true" />
      <span className="destination-card__rating">★ {destination.rating}</span>
      <div className="destination-card__info">
        <h3 className="destination-card__name">{destination.name}</h3>
        <p className="destination-card__meta">
          {destination.country} · {destination.tags}
        </p>
      </div>
    </article>
  );
}

/*
  DestinationScrollRow.jsx — a reusable horizontal-scroll row, used for
  both "Popular Destinations" and "Continue Exploring" (different
  heading + a different slice/order of the same destinations dataset).
  Native scroll-snap does the heavy lifting; the two arrow buttons just
  nudge scrollLeft, they don't replace touch/trackpad scrolling.
*/
function DestinationScrollRow({ title, destinations }) {
  const trackRef = useRef(null);

  function scrollByDirection(direction) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.8, behavior: "smooth" });
  }

  return (
    <div className="destination-row">
      <div className="ott-landing__section-head">
        <h2 className="ott-landing__section-title">{title}</h2>
        <div className="destination-row__nav">
          <button
            type="button"
            className="destination-row__nav-btn"
            onClick={() => scrollByDirection(-1)}
            aria-label={`Scroll ${title} left`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            className="destination-row__nav-btn"
            onClick={() => scrollByDirection(1)}
            aria-label={`Scroll ${title} right`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      <div className="destination-row__track" ref={trackRef}>
        {destinations.map((destination) => (
          <DestinationCard key={destination.id} destination={destination} />
        ))}
      </div>
    </div>
  );
}

export default DestinationScrollRow;
