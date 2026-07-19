import { useState } from "react";
import { savePlace, isPlaceSaved } from "../../utils/savedPlacesStorage";
import "./InfoCard.css";
import "./AttractionCard.css";

/*
  AttractionCard.jsx — like InfoCard, but with an "Add to My Places"
  button wired to LocalStorage (see utils/savedPlacesStorage.js). The
  My Places PAGE (Phase 6) will read back whatever gets saved here.

  `useState(() => isPlaceSaved(...))` runs the check only once, on
  first render, instead of on every re-render — the lazy initializer
  form of useState.
*/
function AttractionCard({ destination, name, description, category }) {
  const [isSaved, setIsSaved] = useState(() => isPlaceSaved(destination, name));

  function handleAddToMyPlaces() {
    savePlace({ destination, name, description, category });
    setIsSaved(true);
  }

  return (
    <article className="info-card attraction-card">
      <div className="info-card__header">
        <span className="info-card__icon" aria-hidden="true">
          📍
        </span>
        <h3 className="info-card__title">{name}</h3>
      </div>
      {category && <p className="info-card__meta">{category}</p>}
      <p className="info-card__description">{description}</p>

      <button
        type="button"
        className="attraction-card__save-btn"
        onClick={handleAddToMyPlaces}
        disabled={isSaved}
      >
        {isSaved ? "✓ Added to My Places" : "+ Add to My Places"}
      </button>
    </article>
  );
}

export default AttractionCard;
