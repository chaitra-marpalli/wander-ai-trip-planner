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
        Our AI is researching hotels, restaurants, and attractions. This usually takes under 30
        seconds, but can take a bit longer if the server was idle.
      </p>
    </section>
  );
}

export default TripLoading;
