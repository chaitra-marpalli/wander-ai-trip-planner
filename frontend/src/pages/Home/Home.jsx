import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import HeroCarousel from "../../components/HeroCarousel/HeroCarousel";
import DestinationScrollRow from "../../components/Home/DestinationScrollRow";
import TrendingTrips from "../../components/Home/TrendingTrips";
import FeatureCards from "../../components/Home/FeatureCards";
import StatsCounter from "../../components/Home/StatsCounter";
import Testimonials from "../../components/Home/Testimonials";
import Footer from "../../components/Footer/Footer";
import TripWizard from "../../components/TripWizard/TripWizard";
import TripLoading from "../../components/Dashboard/TripLoading";
import TripError from "../../components/Dashboard/TripError";
import Dashboard from "../../components/Dashboard/Dashboard";
import { useTripPlanner } from "../../hooks/useTripPlanner";
import { DESTINATIONS } from "../../data/destinations";
import "./Home.css";

// Two different orderings of the same dataset so "Popular Destinations"
// and "Continue Exploring" don't look like the exact same row twice.
const POPULAR_DESTINATIONS = [...DESTINATIONS].sort((a, b) => b.rating - a.rating);
const CONTINUE_EXPLORING = [...DESTINATIONS].reverse();

function Home() {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [pendingDestination, setPendingDestination] = useState("");
  const { status, tripData, error, generateTrip, retry, reset, viewSavedTrip } = useTripPlanner();
  const location = useLocation();
  const navigate = useNavigate();

  // Called by the hero search box's "Plan Trip" button — carries
  // whatever destination was typed there into the wizard's first step.
  function handlePlanTrip(destination = "") {
    setPendingDestination(destination);
    setIsWizardOpen(true);
  }

  // The Navbar's global "Plan a Trip" button (visible on every page,
  // not just Home) works by navigating here with router state instead
  // of a new shared context — plain ordinary React Router navigation,
  // not a new state-management layer. Consume it once, then clear it
  // from history so browser back/forward doesn't re-open the wizard.
  //
  // "View Itinerary" on My Places' Saved Trips tab uses the exact same
  // pattern to reopen a past trip's full itinerary here, straight into
  // the Dashboard, via viewSavedTrip() — no new Gemini call needed
  // since the full tripData was already saved.
  useEffect(() => {
    if (location.state?.openWizard) {
      handlePlanTrip("");
      navigate(location.pathname, { replace: true, state: {} });
    } else if (location.state?.viewTripData) {
      viewSavedTrip(location.state.viewTripData);
      navigate(location.pathname, { replace: true, state: {} });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  function handleGenerateTrip(answers) {
    setIsWizardOpen(false);
    generateTrip(answers);
  }

  // While a trip is loading, erroring, or showing, the Home landing
  // makes way for that instead — only shown again once the user resets.
  const isShowingTripFlow = status !== "idle";

  return (
    <main>
      {!isShowingTripFlow && (
        <div className="ott-landing">
          <HeroCarousel onPlanTrip={handlePlanTrip} />

          <div className="container ott-landing__section">
            <DestinationScrollRow title="Popular Destinations" destinations={POPULAR_DESTINATIONS} />
          </div>

          <div className="container ott-landing__section">
            <TrendingTrips />
          </div>

          <div className="container ott-landing__section">
            <DestinationScrollRow title="Continue Exploring" destinations={CONTINUE_EXPLORING} />
          </div>

          <div className="container ott-landing__section">
            <FeatureCards />
          </div>

          <div className="container ott-landing__section">
            <StatsCounter />
          </div>

          <div className="container ott-landing__section">
            <Testimonials />
          </div>

          <Footer />
        </div>
      )}

      <TripWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onGenerate={handleGenerateTrip}
        initialDestination={pendingDestination}
      />

      {status === "loading" && <TripLoading />}

      {status === "error" && <TripError message={error} onRetry={retry} onStartOver={reset} />}

      {status === "success" && tripData && <Dashboard tripData={tripData} onPlanAnotherTrip={reset} />}
    </main>
  );
}

export default Home;
