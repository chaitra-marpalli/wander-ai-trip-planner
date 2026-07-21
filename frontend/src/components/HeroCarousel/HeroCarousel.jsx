import { useEffect, useRef, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import { DESTINATIONS } from "../../data/destinations";
import "./HeroCarousel.css";

const SLIDES = DESTINATIONS.slice(0, 10);
const AUTO_ADVANCE_MS = 4500;

/*
  HeroSlide — one full-bleed background layer. Every slide fetches its
  own photo independently (via the same getDestinationImage pipeline
  DashboardHero.jsx already uses) so all 10 are ready to crossfade
  instantly instead of popping in only once selected. Only the active
  slide is visible (opacity), the rest sit stacked underneath.
*/
function HeroSlide({ destination, isActive }) {
  const [image, setImage] = useState(null);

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
    <div className={`hero-slide ${isActive ? "hero-slide--active" : ""}`} aria-hidden="true">
      <div
        className={`hero-slide__gradient-bg ${
          isLoadingImage ? "hero-slide__gradient-bg--shimmer" : ""
        }`}
      />
      {image?.url && (
        <img src={image.url} alt="" className="hero-slide__photo" decoding="async" />
      )}
      <div className="hero-slide__scrim" />
    </div>
  );
}

/*
  HeroCarousel.jsx — the OTT-style full-screen auto-sliding hero that
  replaces the old static Hero component on the Home page.

  Keeps the exact same "lifting state up" contract Hero used: it
  receives `onPlanTrip(destination)` and doesn't know or care what
  happens next (Home.jsx decides — it opens the Trip Wizard pre-filled
  with whatever destination was typed here).
*/
function HeroCarousel({ onPlanTrip }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [destinationInput, setDestinationInput] = useState("");
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    prefersReducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
  }, []);

  useEffect(() => {
    if (isPaused || prefersReducedMotionRef.current) return undefined;

    const intervalId = setInterval(() => {
      setActiveIndex((current) => (current + 1) % SLIDES.length);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(intervalId);
    // Re-arming on every activeIndex change means a manual prev/next/dot
    // click always gives the next auto-advance a full fresh interval,
    // instead of sometimes firing a moment later and "double jumping".
  }, [isPaused, activeIndex]);

  function goToPrevious() {
    setActiveIndex((current) => (current - 1 + SLIDES.length) % SLIDES.length);
  }

  function goToNext() {
    setActiveIndex((current) => (current + 1) % SLIDES.length);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    onPlanTrip(destinationInput.trim());
  }

  const activeDestination = SLIDES[activeIndex];

  return (
    <section
      className="hero-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="hero-carousel__slides">
        {SLIDES.map((destination, index) => (
          <HeroSlide key={destination.id} destination={destination} isActive={index === activeIndex} />
        ))}
      </div>

      <button
        type="button"
        className="hero-carousel__nav hero-carousel__nav--prev"
        onClick={goToPrevious}
        aria-label="Previous destination"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        type="button"
        className="hero-carousel__nav hero-carousel__nav--next"
        onClick={goToNext}
        aria-label="Next destination"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </button>

      <div className="hero-carousel__content container">
        <span className="hero-carousel__eyebrow">✦ AI Travel Planner</span>

        <h1 className="hero-carousel__heading">Where do you want to travel?</h1>

        <p className="hero-carousel__subtitle">
          Tell us a destination — Wander's AI builds a complete day-by-day itinerary in seconds.
        </p>

        <form className="hero-search" onSubmit={handleSearchSubmit}>
          <span className="hero-search__icon" aria-hidden="true">
            📍
          </span>
          <input
            type="text"
            className="hero-search__input"
            placeholder="e.g. Bali, Paris, Switzerland..."
            value={destinationInput}
            onChange={(event) => setDestinationInput(event.target.value)}
            aria-label="Destination"
          />
          <button type="submit" className="hero-search__btn">
            Plan Trip <span aria-hidden="true">✈️</span>
          </button>
        </form>

        <div className="hero-carousel__caption" key={activeDestination.id}>
          <span className="hero-carousel__caption-name">
            {activeDestination.name}, {activeDestination.country}
          </span>
          <span className="hero-carousel__caption-sep" aria-hidden="true">
            •
          </span>
          <span className="hero-carousel__caption-tagline">{activeDestination.tagline}</span>
        </div>
      </div>

      <div className="hero-carousel__dots" role="tablist" aria-label="Destination slides">
        {SLIDES.map((destination, index) => (
          <button
            key={destination.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show ${destination.name}`}
            className={`hero-carousel__dot ${
              index === activeIndex ? "hero-carousel__dot--active" : ""
            }`}
            onClick={() => setActiveIndex(index)}
          />
        ))}
      </div>
    </section>
  );
}

export default HeroCarousel;
