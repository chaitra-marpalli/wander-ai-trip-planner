import "./TripLoading.css";

// Shown while we're waiting on the backend (which itself is waiting on
// Gemini). A destination-specific message makes the wait feel less like
// a generic spinner and more like something is actually happening.
function TripLoading({ destination }) {
  return (
    <section className="trip-loading container">
      <div className="trip-loading__spinner" aria-hidden="true" />
      <h2 className="trip-loading__title">Planning your trip{destination ? ` to ${destination}` : ""}...</h2>
      <p className="trip-loading__subtitle">
        Our AI is researching hotels, restaurants, and attractions. This can take up to 30 seconds.
      </p>
    </section>
  );
}

export default TripLoading;
