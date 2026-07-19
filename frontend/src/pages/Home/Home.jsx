import { useState } from "react";
import Hero from "../../components/Hero/Hero";
import TripWizard from "../../components/TripWizard/TripWizard";
import TripLoading from "../../components/Dashboard/TripLoading";
import TripError from "../../components/Dashboard/TripError";
import Dashboard from "../../components/Dashboard/Dashboard";
import { useTripPlanner } from "../../hooks/useTripPlanner";
import "./Home.css";

function Home() {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const { status, tripData, error, generateTrip, retry, reset } = useTripPlanner();

  function handleGenerateTrip(answers) {
    setIsWizardOpen(false);
    generateTrip(answers);
  }

  // While a trip is loading, erroring, or showing, the Home hero makes
  // way for that instead — only shown again once the user resets.
  const isShowingTripFlow = status !== "idle";

  return (
    <main>
      {!isShowingTripFlow && <Hero onPlanTrip={() => setIsWizardOpen(true)} />}

      <TripWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        onGenerate={handleGenerateTrip}
      />

      {status === "loading" && <TripLoading />}

      {status === "error" && <TripError message={error} onRetry={retry} onStartOver={reset} />}

      {status === "success" && tripData && <Dashboard tripData={tripData} onPlanAnotherTrip={reset} />}
    </main>
  );
}

export default Home;
