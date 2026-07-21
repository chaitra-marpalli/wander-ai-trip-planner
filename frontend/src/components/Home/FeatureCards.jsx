import { Link } from "react-router-dom";
import { FEATURES } from "../../data/features";
import "./FeatureCards.css";

/*
  FeatureCards.jsx — a compact icon+label+description strip describing
  what the app does. Most items are purely descriptive; "Save &
  Organize" is the one that maps to a real existing route (see
  features.js's optional `to` field), so it renders as a <Link>
  reusing that route rather than a plain div.
*/
function FeatureCards() {
  return (
    <div className="feature-cards-section">
      <div className="feature-cards">
        {FEATURES.map((feature) => {
          const CardTag = feature.to ? Link : "div";
          const cardProps = feature.to ? { to: feature.to } : {};

          return (
            <CardTag key={feature.id} className="feature-card" {...cardProps}>
              <span className="feature-card__icon" aria-hidden="true">
                {feature.icon}
              </span>
              <div className="feature-card__text">
                <h3 className="feature-card__label">{feature.label}</h3>
                <p className="feature-card__description">{feature.description}</p>
              </div>
            </CardTag>
          );
        })}
      </div>
    </div>
  );
}

export default FeatureCards;
