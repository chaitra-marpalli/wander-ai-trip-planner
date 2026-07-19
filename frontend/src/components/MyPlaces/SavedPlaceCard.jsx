import "./SavedPlaceCard.css";

/*
  SavedPlaceCard.jsx — one saved attraction, with the two actions the
  brief asks for: Remove, and Mark/Unmark Visited.

  This component doesn't touch LocalStorage itself — it just calls
  `onRemove(place.id)` / `onToggleVisited(place.id)`. The MyPlaces page
  (the parent) owns the actual storage calls and state update, keeping
  this component purely presentational and easy to reuse or test.
*/
function SavedPlaceCard({ place, onRemove, onToggleVisited }) {
  const cardClassName = place.visited
    ? "saved-place-card saved-place-card--visited"
    : "saved-place-card";

  return (
    <article className={cardClassName}>
      <div className="saved-place-card__header">
        <h3 className="saved-place-card__name">{place.name}</h3>
        {place.visited && <span className="saved-place-card__badge">✓ Visited</span>}
      </div>

      <p className="saved-place-card__destination">📍 {place.destination}</p>
      {place.category && <p className="saved-place-card__category">{place.category}</p>}
      <p className="saved-place-card__description">{place.description}</p>

      <div className="saved-place-card__actions">
        <button
          type="button"
          className="saved-place-card__action"
          onClick={() => onToggleVisited(place.id)}
        >
          {place.visited ? "Unmark Visited" : "Mark Visited"}
        </button>
        <button
          type="button"
          className="saved-place-card__action saved-place-card__action--danger"
          onClick={() => onRemove(place.id)}
        >
          Remove
        </button>
      </div>
    </article>
  );
}

export default SavedPlaceCard;
