import { useEffect, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import "./TripLoading.css";

// Shown while we're waiting on the backend (which itself is waiting on
// Gemini). Reuses the destination typed in the wizard to fetch a real
// photo (same getDestinationImage idiom as everywhere else) so the
// wait feels like a continuation of the wizard rather than a generic
// spinner screen.
function TripLoading({ destination }) {
  const [image, setImage] = useState(null);
  const [isPhotoVisible, setIsPhotoVisible] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    getDestinationImage(destination || "travel adventure sunset").then((result) => {
      if (!isCancelled) setImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, [destination]);

  const isLoadingImage = image === null;

  return (
    <section className="ott-landing trip-loading">
      <div
        className={`trip-loading__bg ${isLoadingImage ? "trip-loading__bg--shimmer" : ""}`}
        aria-hidden="true"
      />
      {image?.url && (
        <img
          src={image.url}
          alt=""
          className={`trip-loading__photo ${isPhotoVisible ? "trip-loading__photo--visible" : ""}`}
          decoding="async"
          onLoad={() => setIsPhotoVisible(true)}
        />
      )}
      <div className="trip-loading__scrim" aria-hidden="true" />

      <div className="trip-loading__card container">
        <span className="trip-loading__icon" aria-hidden="true">
          ✓
        </span>
        <h2 className="trip-loading__title">
          All Set! We're crafting your <span className="trip-loading__title-accent">perfect trip</span>{" "}
          ✨
        </h2>
        <p className="trip-loading__subtitle">
          Sit back and relax while we create a personalized itinerary
          {destination ? ` for ${destination}` : ""} just for you.
        </p>
        <span className="trip-loading__pill">
          <span className="trip-loading__spinner" aria-hidden="true" />
          This may take a few seconds...
        </span>
      </div>
    </section>
  );
}

export default TripLoading;
