import { Link } from "react-router-dom";
import { FEATURES } from "../../data/features";
import "./FeatureCards.css";

/*
  FeatureCards.jsx — glass cards describing what the app does. Most
  are purely descriptive; "Saved Trips" is the one that maps to a real
  existing route (see features.js's optional `to` field), so it
  renders as a <Link> reusing that route rather than a plain div.
*/
function FeatureCards() {
  return (
    <div className="feature-cards-section">
      <div className="ott-landing__section-head">
        <h2 className="ott-landing__section-title">Everything You Need</h2>
      </div>

      <div className="feature-cards">
        {FEATURES.map((feature) => {
          const CardTag = feature.to ? Link : "div";
          const cardProps = feature.to ? { to: feature.to } : {};

          return (
            <CardTag key={feature.id} className="feature-card" {...cardProps}>
              <span className="feature-card__icon">{feature.icon}</span>
              <h3 className="feature-card__label">{feature.label}</h3>
              <p className="feature-card__description">{feature.description}</p>
            </CardTag>
          );
        })}
      </div>
    </div>
  );
}

export default FeatureCards;
