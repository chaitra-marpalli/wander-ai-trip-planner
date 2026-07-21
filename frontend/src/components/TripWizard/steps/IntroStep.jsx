import WizardStepLayout from "../WizardStepLayout";

// Step 0 — a cosmetic welcome screen shown before the first real
// question. Doesn't collect an answer; "Skip All" and "Start Planning"
// both just advance past it (see TripWizard.jsx's footer rendering).
function IntroStep() {
  return (
    <WizardStepLayout
      title={
        <>
          Let's plan your perfect trip <span aria-hidden="true">✨</span>
        </>
      }
      subtitle="Answer a few quick questions and we'll craft a personalized itinerary just for you."
    >
      <p className="wizard-step__hint">📍 You can skip any question.</p>
    </WizardStepLayout>
  );
}

export default IntroStep;
