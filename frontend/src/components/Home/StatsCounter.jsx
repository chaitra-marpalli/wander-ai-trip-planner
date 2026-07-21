import { useCountUp } from "../../hooks/useCountUp";
import "./StatsCounter.css";

const STATS = [
  { id: "countries", target: 100, suffix: "+", label: "Countries" },
  { id: "itineraries", target: 5000, suffix: "+", label: "Itineraries" },
  { id: "users", target: 50, suffix: "K+", label: "Users" },
];

function StatItem({ target, suffix, label }) {
  const { value, ref } = useCountUp(target);

  return (
    <div className="stat-counter" ref={ref}>
      <div className="stat-counter__value">
        {value.toLocaleString()}
        {suffix}
      </div>
      <div className="stat-counter__label">{label}</div>
    </div>
  );
}

function StatsCounter() {
  return (
    <div className="stats-counter-section">
      <div className="ott-landing__section-head stats-counter-section__head">
        <h2 className="ott-landing__section-title">Trusted by Travelers Worldwide</h2>
      </div>

      <div className="stats-counter-grid">
        {STATS.map((stat) => (
          <StatItem key={stat.id} {...stat} />
        ))}
      </div>
    </div>
  );
}

export default StatsCounter;
