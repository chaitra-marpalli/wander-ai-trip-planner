import "./TipsCard.css";

// One reusable bullet-list card, used for both Packing Tips and Travel
// Tips — same shape (icon, title, list of short strings), just
// different data and icon passed in as props.
function TipsCard({ icon, title, tips }) {
  return (
    <div className="tips-card">
      <h3 className="tips-card__title">
        <span aria-hidden="true">{icon}</span> {title}
      </h3>
      <ul className="tips-card__list">
        {tips.map((tip, index) => (
          <li key={index} className="tips-card__item">
            {tip}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default TipsCard;
