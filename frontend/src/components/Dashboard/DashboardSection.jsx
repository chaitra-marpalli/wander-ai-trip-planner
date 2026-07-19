import "./DashboardSection.css";

// Every section of the dashboard (Hotels, Restaurants, Attractions,
// Itinerary, Packing Tips, Travel Tips) shares the same "icon + title +
// content" shape. Centralizing that here means adding a new section
// later is just one more usage of this component, not new layout code.
function DashboardSection({ icon, title, children }) {
  return (
    <section className="dashboard-section container">
      <h2 className="dashboard-section__title">
        <span aria-hidden="true">{icon}</span> {title}
      </h2>
      {children}
    </section>
  );
}

export default DashboardSection;
