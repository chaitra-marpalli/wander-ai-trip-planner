import { useEffect, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import "./DashboardHero.css";

/*
  DashboardHero.jsx — the ONE large hero image on the generated
  itinerary page (per the brief: only one, a real photo, not AI-
  generated).

  Layering, back to front:
  1. The gradient blobs (always rendered) — these ALSO double as the
     loading skeleton AND the final fallback if no photo is ever found,
     so there's no separate "skeleton" vs "fallback" code path to build.
  2. A real <img>, faded in only once the browser confirms it has
     actually finished loading (via onLoad) — never shown half-loaded.
  3. A dark gradient scrim (var(--gradient-hero-overlay)) so the title
     text stays readable over a bright photo.
  4. A small Unsplash attribution credit — required by Unsplash's API
     usage guidelines whenever one of their photos is displayed.

  The image fetch runs in its own effect, independent of the rest of
  the Dashboard's data — so the stat cards, hotels, itinerary etc. all
  render immediately and are never blocked waiting on this photo.
*/
function DashboardHero({ destination, overview }) {
  const [image, setImage] = useState(null);
  const [isPhotoVisible, setIsPhotoVisible] = useState(false);

  // No API key needed for this — Google Maps' plain search URL scheme
  // is a public, keyless way to deep-link into a search query.
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`;

  useEffect(() => {
    let isCancelled = false;

    setImage(null);
    setIsPhotoVisible(false);

    getDestinationImage(destination).then((result) => {
      if (!isCancelled) setImage(result);
    });

    // If the destination changes before this resolves (shouldn't
    // normally happen once a dashboard is showing, but Dashboard could
    // in principle re-render for a different trip), don't apply a
    // stale photo meant for the previous destination.
    return () => {
      isCancelled = true;
    };
  }, [destination]);

  const isLoadingImage = image === null;

  return (
    <section className="dashboard-hero">
      <div
        className={`dashboard-hero__background ${isLoadingImage ? "dashboard-hero__background--shimmer" : ""}`}
        aria-hidden="true"
      >
        <div className="dashboard-hero__blob dashboard-hero__blob--one" />
        <div className="dashboard-hero__blob dashboard-hero__blob--two" />
      </div>

      {image?.url && (
        <>
          <img
            src={image.url}
            alt={`Scenic view of ${destination}`}
            className={`dashboard-hero__photo ${isPhotoVisible ? "dashboard-hero__photo--visible" : ""}`}
            decoding="async"
            onLoad={() => setIsPhotoVisible(true)}
          />
          <div className="dashboard-hero__scrim" aria-hidden="true" />
          {image.photographer && (
            <a
              className="dashboard-hero__credit"
              href={image.photographerUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Photo by {image.photographer} on Unsplash
            </a>
          )}
        </>
      )}

      <div className="dashboard-hero__content container">
        <span className="dashboard-hero__eyebrow">Your AI-generated trip</span>
        <h1 className="dashboard-hero__title">{destination}</h1>
        <p className="dashboard-hero__overview">{overview}</p>
        <a
          className="dashboard-hero__map-btn"
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          📍 Open in Google Maps
        </a>
      </div>
    </section>
  );
}

export default DashboardHero;
