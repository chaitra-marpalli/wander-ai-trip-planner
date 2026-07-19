import Button from "../Button/Button";
import "./TripError.css";

// Shown whenever useTripPlanner's status is "error" — covers every
// failure mode the hook can produce (network error, timeout, invalid
// JSON, empty response, validation error) with the SAME UI, since the
// hook has already turned all of them into one friendly `message`.
function TripError({ message, onRetry, onStartOver }) {
  return (
    <section className="trip-error container">
      <span className="trip-error__icon" aria-hidden="true">
        ⚠️
      </span>
      <h2 className="trip-error__title">We couldn't generate your trip</h2>
      <p className="trip-error__message">{message}</p>
      <div className="trip-error__actions">
        <Button onClick={onRetry}>Try Again</Button>
        <Button variant="secondary" onClick={onStartOver}>
          Start Over
        </Button>
      </div>
    </section>
  );
}

export default TripError;
