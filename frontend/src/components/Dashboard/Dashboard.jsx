import Button from "../Button/Button";
import DashboardHero from "./DashboardHero";
import StatCard from "./StatCard";
import DashboardSection from "./DashboardSection";
import InfoCard from "./InfoCard";
import AttractionCard from "./AttractionCard";
import ItineraryDay from "./ItineraryDay";
import TipsCard from "./TipsCard";
import { exportTripToPdf } from "../../utils/exportTripPdf";
import "./Dashboard.css";

/*
  Dashboard.jsx — renders the AI's structured trip plan.

  Every array field is read with `?? []` (nullish coalescing) before
  mapping over it. Even though our backend's responseSchema marks these
  fields as required, defending against a missing/malformed field here
  is cheap insurance — it's the difference between "one section renders
  empty" and "the whole page crashes" if the AI ever returns something
  unexpected. This directly implements the brief's "never crash" rule
  at the rendering layer, not just the network layer.
*/
function Dashboard({ tripData, onPlanAnotherTrip }) {
  const {
    destination,
    overview,
    bestTimeToVisit,
    estimatedBudget,
    weather,
    currency,
    localLanguage,
    timeZone,
    emergencyNumbers,
    hotels,
    restaurants,
    attractions,
    itinerary,
    packingTips,
    travelTips,
  } = tripData;

  return (
    <div className="dashboard">
      <DashboardHero destination={destination} overview={overview} />

      {/* Stat cards — core trip facts plus a few informational ones.
          Every value here is optional in the AI's response, so each
          falls back to a plain "Not available" instead of rendering
          blank or crashing on undefined. */}
      <section className="dashboard-stats container">
        <StatCard icon="📅" label="Best Time to Visit" value={bestTimeToVisit} />
        <StatCard icon="💰" label="Estimated Budget" value={estimatedBudget} />
        <StatCard icon="🌤️" label="Weather" value={weather || "Weather unavailable"} />
        <StatCard icon="💱" label="Currency" value={currency || "Not available"} />
        <StatCard icon="🗣️" label="Local Language" value={localLanguage || "Not available"} />
        <StatCard icon="🕒" label="Time Zone" value={timeZone || "Not available"} />
      </section>

      {(hotels ?? []).length > 0 && (
        <DashboardSection icon="🏨" title="Hotels">
          <div className="dashboard-card-grid">
            {hotels.map((hotel) => (
              <InfoCard
                key={hotel.name}
                icon="🏨"
                title={hotel.name}
                meta={hotel.priceRange}
                description={hotel.description}
              />
            ))}
          </div>
        </DashboardSection>
      )}

      {(restaurants ?? []).length > 0 && (
        <DashboardSection icon="🍽️" title="Restaurants">
          <div className="dashboard-card-grid">
            {restaurants.map((restaurant) => (
              <InfoCard
                key={restaurant.name}
                icon="🍽️"
                title={restaurant.name}
                meta={[restaurant.cuisine, restaurant.priceRange].filter(Boolean).join(" · ")}
                description={restaurant.description}
              />
            ))}
          </div>
        </DashboardSection>
      )}

      {(attractions ?? []).length > 0 && (
        <DashboardSection icon="🧭" title="Recommended Attractions">
          <div className="dashboard-card-grid">
            {attractions.map((attraction) => (
              <AttractionCard
                key={attraction.name}
                destination={destination}
                name={attraction.name}
                description={attraction.description}
                category={attraction.category}
              />
            ))}
          </div>
        </DashboardSection>
      )}

      {(itinerary ?? []).length > 0 && (
        <DashboardSection icon="🗓️" title="Day-Wise Itinerary">
          {itinerary.map((day) => (
            <ItineraryDay key={day.day} day={day.day} title={day.title} activities={day.activities ?? []} />
          ))}
        </DashboardSection>
      )}

      {((packingTips ?? []).length > 0 ||
        (travelTips ?? []).length > 0 ||
        (emergencyNumbers ?? []).length > 0) && (
        <DashboardSection icon="💡" title="Tips">
          <div className="dashboard-tips-grid">
            {(packingTips ?? []).length > 0 && (
              <TipsCard icon="🎒" title="Packing Tips" tips={packingTips} />
            )}
            {(travelTips ?? []).length > 0 && <TipsCard icon="🧭" title="Travel Tips" tips={travelTips} />}
            {(emergencyNumbers ?? []).length > 0 && (
              <TipsCard icon="🚨" title="Emergency Numbers" tips={emergencyNumbers} />
            )}
          </div>
        </DashboardSection>
      )}

      <div className="dashboard-footer container">
        <Button variant="primary" onClick={() => exportTripToPdf(tripData)}>
          ⬇️ Export as PDF
        </Button>
        <Button variant="secondary" onClick={onPlanAnotherTrip}>
          Plan Another Trip
        </Button>
      </div>
    </div>
  );
}

export default Dashboard;
