import { useEffect, useState } from "react";
import { getDestinationImage } from "../../services/imageService";
import { useCountUp } from "../../hooks/useCountUp";
import Footer from "../../components/Footer/Footer";
import "./About.css";

/* ---------- Small inline line icons (no icon library dependency) ---------- */

function SparkleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19 15l.7 2.3L22 18l-2.3.7L19 21l-.7-2.3L16 18l2.3-.7L19 15z"
      />
    </svg>
  );
}

function HeartIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21s-7.5-4.6-10-9.3C.5 8.5 2 5 5.5 5c2 0 3.5 1.2 4.5 2.7C11 6.2 12.5 5 14.5 5 18 5 19.5 8.5 18 11.7 15.5 16.4 12 21 12 21z"
      />
    </svg>
  );
}

function MapIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 6c-1.5-1.2-3.5-2-6-2v13c2.5 0 4.5.8 6 2 1.5-1.2 3.5-2 6-2V4c-2.5 0-4.5.8-6 2z"
      />
      <path strokeLinecap="round" d="M12 6v13" />
    </svg>
  );
}

function GlobeIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" d="M3 12h18" />
      <path
        strokeLinecap="round"
        d="M12 3c2.5 2.5 4 5.5 4 9s-1.5 6.5-4 9c-2.5-2.5-4-5.5-4-9s1.5-6.5 4-9z"
      />
    </svg>
  );
}

function PlaneIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
    </svg>
  );
}

function PeopleIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <circle cx="9" cy="8" r="3" />
      <path strokeLinecap="round" d="M2.5 21v-1.5A5 5 0 0 1 7.5 14.5h1A5 5 0 0 1 13.5 19.5V21" />
      <circle cx="17.5" cy="9.5" r="2.3" />
      <path strokeLinecap="round" d="M15.5 21v-1.2a4 4 0 0 1 3-3.87" />
    </svg>
  );
}

function SmileyIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 14s1.5 2 4 2 4-2 4-2" />
      <circle cx="9" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="15" cy="9.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

const FEATURE_CARDS = [
  {
    id: "ai-itineraries",
    title: "AI Powered Itineraries",
    description:
      "Smart AI crafts personalized itineraries based on your preferences, budget, and style.",
    icon: SparkleIcon,
  },
  {
    id: "personalized",
    title: "Personalized for You",
    description:
      "Every trip is tailored to your interests, travel style, and the kind of experiences you love.",
    icon: HeartIcon,
  },
  {
    id: "confidence",
    title: "Explore with Confidence",
    description: "Get top recommendations, local tips, and travel support all in one place.",
    icon: MapIcon,
  },
  {
    id: "discover",
    title: "Discover the World",
    description: "From hidden gems to iconic landmarks, explore places worth remembering.",
    icon: GlobeIcon,
  },
];

const STATS = [
  { id: "trips", target: 50, suffix: "K+", label: "Trips Planned", icon: PlaneIcon },
  { id: "travelers", target: 30, suffix: "K+", label: "Happy Travelers", icon: PeopleIcon },
  { id: "countries", target: 120, suffix: "+", label: "Countries", icon: GlobeIcon },
  { id: "satisfaction", target: 98, suffix: "%", label: "Satisfaction Rate", icon: SmileyIcon },
];

/*
  AboutHero — a single static full-bleed photo hero (unlike Home's
  HeroCarousel, there's no slide rotation here — just one image). Reuses
  the same getDestinationImage() fetch-and-fade idiom as everywhere
  else; the query is a generic travel scene rather than a place name,
  which the backend's Unsplash search happily accepts either way.
*/
function AboutHero() {
  const [image, setImage] = useState(null);
  const [isPhotoVisible, setIsPhotoVisible] = useState(false);

  useEffect(() => {
    let isCancelled = false;
    getDestinationImage("mountain hiker sunset adventure").then((result) => {
      if (!isCancelled) setImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, []);

  const isLoadingImage = image === null;

  return (
    <section className="about-hero">
      <div
        className={`about-hero__gradient-bg ${
          isLoadingImage ? "about-hero__gradient-bg--shimmer" : ""
        }`}
      />
      {image?.url && (
        <img
          src={image.url}
          alt=""
          className={`about-hero__photo ${isPhotoVisible ? "about-hero__photo--visible" : ""}`}
          decoding="async"
          onLoad={() => setIsPhotoVisible(true)}
        />
      )}
      <div className="about-hero__scrim" />

      <div className="about-hero__content container">
        <span className="about-hero__eyebrow">About Wander</span>
        <h1 className="about-hero__heading">Your AI Travel Companion</h1>
        <p className="about-hero__subtitle">
          Wander AI Trip Planner helps you discover the world and plan unforgettable journeys
          with the power of AI.
        </p>
      </div>
    </section>
  );
}

function StatItem({ target, suffix, label, icon: Icon }) {
  const { value, ref } = useCountUp(target);

  return (
    <div className="about-stat" ref={ref}>
      <span className="about-stat__icon" aria-hidden="true">
        <Icon />
      </span>
      <div>
        <div className="about-stat__value">
          {value.toLocaleString()}
          {suffix}
        </div>
        <div className="about-stat__label">{label}</div>
      </div>
    </div>
  );
}

function About() {
  return (
    <main className="ott-landing about-page">
      <AboutHero />

      <div className="container ott-landing__section">
        <div className="about-feature-cards">
          {FEATURE_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <article key={card.id} className="about-feature-card">
                <span className="about-feature-card__icon" aria-hidden="true">
                  <Icon />
                </span>
                <h2 className="about-feature-card__title">{card.title}</h2>
                <p className="about-feature-card__description">{card.description}</p>
              </article>
            );
          })}
        </div>
      </div>

      <div className="container about-stats-wrap">
        <div className="about-stats-bar">
          {STATS.map((stat) => (
            <StatItem key={stat.id} {...stat} />
          ))}
        </div>
      </div>

      <Footer />
    </main>
  );
}

export default About;
