import Button from "../Button/Button";
import "./Hero.css";

/*
  Hero.jsx — the big banner at the top of the Home page.

  It receives `onPlanTrip` as a prop instead of deciding for itself what
  happens when the button is clicked. This is the "lifting state up"
  pattern: Hero doesn't know or care whether clicking opens a wizard, a
  modal, or navigates to another page — that decision belongs to Home.jsx,
  which is what makes Hero reusable and easy to test in isolation.
*/
function Hero({ onPlanTrip }) {
  return (
    <section className="hero">
      {/* Decorative background. aria-hidden because it's purely visual
          and screen readers should skip it. Built with CSS gradients
          instead of a photo so the page stays fast and works offline. */}
      <div className="hero__background" aria-hidden="true">
        <div className="hero__blob hero__blob--one" />
        <div className="hero__blob hero__blob--two" />
        <div className="hero__blob hero__blob--three" />
      </div>

      <div className="hero__content container">
        <span className="hero__eyebrow">AI-Powered Trip Planning</span>

        <h1 className="hero__heading">Where do you want to travel?</h1>

        <p className="hero__subtitle">
          Tell us your destination, budget, and interests — Wander's AI
          builds a complete day-by-day itinerary in seconds.
        </p>

        <Button size="lg" onClick={onPlanTrip}>
          Plan My Trip
        </Button>
      </div>
    </section>
  );
}

export default Hero;
