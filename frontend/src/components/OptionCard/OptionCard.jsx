import "./OptionCard.css";

/*
  OptionCard.jsx — a clickable, selectable card. Reused for 4 different
  questions: Budget range, Travel Style, Interests, and Stay Preference.

  It doesn't know or care whether it's part of a single-select or
  multi-select question — it just shows itself as selected or not
  (via the `selected` prop) and reports clicks (via `onClick`). The
  parent step component decides what "selecting" this card actually
  means (replace the answer, or toggle it in/out of an array).
*/
function OptionCard({ icon, label, description, selected, onClick }) {
  const className = selected ? "option-card option-card--selected" : "option-card";

  return (
    <button
      type="button"
      className={className}
      onClick={onClick}
      aria-pressed={selected}
    >
      {selected && (
        <span className="option-card__check" aria-hidden="true">
          ✓
        </span>
      )}
      {icon && <span className="option-card__icon">{icon}</span>}
      <span className="option-card__label">{label}</span>
      {description && <span className="option-card__description">{description}</span>}
    </button>
  );
}

export default OptionCard;
