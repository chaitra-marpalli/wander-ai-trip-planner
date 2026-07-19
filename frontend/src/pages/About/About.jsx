import "./About.css";

// Static content array instead of hardcoding 3 near-identical <article>
// blocks — the same ".map() over data" pattern used for the wizard's
// option lists. Easy to add a 4th card later by adding one object here.
const ABOUT_CARDS = [
  {
    icon: "🧭",
    title: "What is Wander?",
    description:
      "Wander is an AI trip planning assistant. Tell it where you want to go, your budget, and what you enjoy — it builds a complete itinerary with hotels, restaurants, attractions, and a day-by-day plan.",
  },
  {
    icon: "⚙️",
    title: "How it works",
    description:
      "Answer a few quick questions in our guided wizard. Our AI researches real hotels, restaurants, and attractions for your destination and turns them into a structured, ready-to-use trip plan.",
  },
  {
    icon: "💾",
    title: "Save what you love",
    description:
      "Found an attraction you don't want to forget? Add it to My Places with one click, and track which ones you've already visited — saved right in your browser.",
  },
];

function About() {
  return (
    <main className="page container">
      <header className="about__header">
        <h1>About Wander</h1>
        <p className="about__subtitle">
          A calmer way to plan a trip — powered by AI, designed to feel effortless.
        </p>
      </header>

      <div className="about__cards">
        {ABOUT_CARDS.map((card) => (
          <article key={card.title} className="about-card">
            <span className="about-card__icon" aria-hidden="true">
              {card.icon}
            </span>
            <h2 className="about-card__title">{card.title}</h2>
            <p className="about-card__description">{card.description}</p>
          </article>
        ))}
      </div>
    </main>
  );
}

export default About;
