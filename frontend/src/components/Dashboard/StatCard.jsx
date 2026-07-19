import "./StatCard.css";

// A small stat display, used for the 3 cards: Best Time, Estimated
// Budget, Weather. `value` is allowed to be a fallback string like
// "Weather unavailable" — this component doesn't know or care, it
// just displays whatever text it's given.
function StatCard({ icon, label, value }) {
  return (
    <div className="stat-card">
      <span className="stat-card__icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="stat-card__label">{label}</p>
        <p className="stat-card__value">{value}</p>
      </div>
    </div>
  );
}

export default StatCard;
