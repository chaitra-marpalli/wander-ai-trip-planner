import "./InfoCard.css";

/*
  InfoCard.jsx — a generic "place" card reused for BOTH hotels and
  restaurants, since they're structurally the same thing: a name, an
  optional short meta line (price range / cuisine), and a description.
  Rather than building HotelCard and RestaurantCard as near-duplicate
  components, both sections map their data onto this one component
  with different props.
*/
function InfoCard({ icon, title, meta, description }) {
  return (
    <article className="info-card">
      <div className="info-card__header">
        <span className="info-card__icon" aria-hidden="true">
          {icon}
        </span>
        <h3 className="info-card__title">{title}</h3>
      </div>
      {meta && <p className="info-card__meta">{meta}</p>}
      <p className="info-card__description">{description}</p>
    </article>
  );
}

export default InfoCard;
