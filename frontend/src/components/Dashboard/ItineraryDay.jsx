import { useState } from "react";
import "./ItineraryDay.css";

// Each day card manages its OWN expanded/collapsed state independently
// — expanding Day 2 has no effect on Day 1 or Day 3, because the state
// lives inside this component, not lifted up to a shared parent.
function ItineraryDay({ day, title, activities }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="itinerary-day">
      <button
        type="button"
        className="itinerary-day__header"
        onClick={() => setIsExpanded((previous) => !previous)}
        aria-expanded={isExpanded}
      >
        <span className="itinerary-day__badge">Day {day}</span>
        <span className="itinerary-day__title">{title}</span>
        <span className={`itinerary-day__chevron ${isExpanded ? "itinerary-day__chevron--open" : ""}`}>
          ▾
        </span>
      </button>

      {isExpanded && (
        <ul className="itinerary-day__activities">
          {activities.map((activity, index) => (
            // Activities don't have stable ids from the AI response, and
            // their order never changes within a day, so the array
            // index is an acceptable React key here.
            <li key={index} className="itinerary-day__activity">
              {activity}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ItineraryDay;
