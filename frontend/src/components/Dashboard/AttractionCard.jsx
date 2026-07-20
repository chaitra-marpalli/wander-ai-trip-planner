import { useEffect, useState } from "react";
import { savePlace, isPlaceSaved } from "../../utils/savedPlacesStorage";
import "./InfoCard.css";
import "./AttractionCard.css";

/*
  AttractionCard.jsx — like InfoCard, but with an "Add to My Places"
  button wired to savedPlacesStorage.js (Supabase, falling back to
  LocalStorage — see that file). isPlaceSaved()/savePlace() are async
  (a Supabase call is a network request), so the initial "already
  saved?" check runs in an effect rather than a lazy useState
  initializer, guarded against a stale update the same way
  DashboardHero.jsx guards its own async image fetch.
*/
function AttractionCard({ destination, name, description, category }) {
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    isPlaceSaved(destination, name).then((saved) => {
      if (!isCancelled) setIsSaved(saved);
    });

    return () => {
      isCancelled = true;
    };
  }, [destination, name]);

  function handleAddToMyPlaces() {
    savePlace({ destination, name, description, category }).then(() => setIsSaved(true));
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
