import { useEffect, useRef, useState } from "react";
import Button from "../Button/Button";
import { useDestinationCurrency } from "../../hooks/useDestinationCurrency";
import WizardProgressBar from "./WizardProgressBar";
import DestinationStep from "./steps/DestinationStep";
import DaysStep from "./steps/DaysStep";
import TravellersStep from "./steps/TravellersStep";
import BudgetStep from "./steps/BudgetStep";
import TravelStyleStep from "./steps/TravelStyleStep";
import InterestsStep from "./steps/InterestsStep";
import StayStep from "./steps/StayStep";
import ReviewStep from "./steps/ReviewStep";
import "./TripWizard.css";

// 7 questions + 1 review screen = 8 total steps.
const TOTAL_STEPS = 8;
const REVIEW_STEP_INDEX = TOTAL_STEPS - 1;

const INITIAL_ANSWERS = {
  destination: "",
  days: 3,
  travellers: 1,
  budget: "",
  travelStyle: "",
  interests: [],
  stayPreference: "",
};

// Each function checks whether the answer for that step index is
// "complete enough" to allow clicking Next. Index in this array must
// line up with the step order used in renderCurrentStep() below.
function isStepValid(stepIndex, answers) {
  switch (stepIndex) {
    case 0:
      return answers.destination.trim().length > 0;
    case 1:
      return answers.days >= 1;
    case 2:
      return answers.travellers >= 1;
    case 3:
      return answers.budget !== "";
    case 4:
      return answers.travelStyle !== "";
    case 5:
      return answers.interests.length > 0;
    case 6:
      return answers.stayPreference !== "";
    default:
      return true; // review step
  }
}

/*
  TripWizard.jsx — the multi-step modal.

  Props:
  - isOpen: whether the modal should render at all
  - onClose: called when the user closes/cancels the wizard
  - onGenerate: called with the final answers object when the user
    clicks "Generate My Trip" on the review screen
*/
function TripWizard({ isOpen, onClose, onGenerate, initialDestination = "" }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState(INITIAL_ANSWERS);

  // Detects which currency the Budget step should show, based on the
  // destination typed so far (debounced — see the hook itself).
  const { currency } = useDestinationCurrency(answers.destination);

  // If the detected currency CHANGES after a budget tier was already
  // picked (e.g. user goes back and switches the destination from a
  // US city to an Indian one), that old answer belongs to the wrong
  // currency's option set entirely (its id wouldn't even match any
  // currently-displayed option) — so it must be cleared, not silently
  // carried over as an invalid, invisible selection.
  const previousCurrencyRef = useRef(currency);
  useEffect(() => {
    if (previousCurrencyRef.current !== currency) {
      previousCurrencyRef.current = currency;
      setAnswers((previousAnswers) => ({ ...previousAnswers, budget: "" }));
    }
  }, [currency]);

  // Close on Escape key, and prevent the page behind the modal from
  // scrolling while it's open. Both are cleaned up when the wizard
  // closes or the component unmounts, so listeners never pile up.
  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") handleClose();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // The wizard modal stays mounted (just hidden) between opens, so a
  // plain useState(INITIAL_ANSWERS) initializer would only ever apply
  // once, on the very first mount — this re-seeds the destination
  // every time the wizard actually opens, using whatever the hero
  // search box (or any future caller) passed in as a starting point.
  useEffect(() => {
    if (isOpen) {
      setAnswers({ ...INITIAL_ANSWERS, destination: initialDestination });
      setStepIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  function updateAnswer(field, value) {
    setAnswers((previousAnswers) => ({ ...previousAnswers, [field]: value }));
  }

  // Interests is the one multi-select question: clicking an already
  // selected chip removes it, clicking an unselected one adds it.
  function toggleInterest(interestId) {
    setAnswers((previousAnswers) => {
      const isSelected = previousAnswers.interests.includes(interestId);
      const nextInterests = isSelected
        ? previousAnswers.interests.filter((id) => id !== interestId)
        : [...previousAnswers.interests, interestId];
      return { ...previousAnswers, interests: nextInterests };
    });
  }

  function goToNextStep() {
    setStepIndex((current) => Math.min(current + 1, REVIEW_STEP_INDEX));
  }

  function goToPreviousStep() {
    setStepIndex((current) => Math.max(current - 1, 0));
  }

  function handleClose() {
    onClose();
    // Reset for next time, after the close animation would have room to run.
    setStepIndex(0);
    setAnswers(INITIAL_ANSWERS);
  }

  function handleGenerateTrip() {
    // `currency` isn't something the user directly answered — it's
    // detected metadata the backend needs so Gemini prices the whole
    // trip consistently (see backend/src/utils/buildPrompt.js).
    onGenerate({ ...answers, currency });
    handleClose();
  }

  function renderCurrentStep() {
    switch (stepIndex) {
      case 0:
        return (
          <DestinationStep
            value={answers.destination}
            onChange={(value) => updateAnswer("destination", value)}
          />
        );
      case 1:
        return <DaysStep value={answers.days} onChange={(value) => updateAnswer("days", value)} />;
      case 2:
        return (
          <TravellersStep
            value={answers.travellers}
            onChange={(value) => updateAnswer("travellers", value)}
          />
        );
      case 3:
        return (
          <BudgetStep
            value={answers.budget}
            currency={currency}
            onChange={(value) => updateAnswer("budget", value)}
          />
        );
      case 4:
        return (
          <TravelStyleStep
            value={answers.travelStyle}
            onChange={(value) => updateAnswer("travelStyle", value)}
          />
        );
      case 5:
        return <InterestsStep selected={answers.interests} onToggle={toggleInterest} />;
      case 6:
        return (
          <StayStep
            value={answers.stayPreference}
            onChange={(value) => updateAnswer("stayPreference", value)}
          />
        );
      default:
        return <ReviewStep answers={answers} currency={currency} onEditStep={setStepIndex} />;
    }
  }

  const isReviewStep = stepIndex === REVIEW_STEP_INDEX;
  const canGoNext = isStepValid(stepIndex, answers);

  return (
    // Clicking the dark backdrop closes the wizard. Clicking inside the
    // modal card itself must NOT close it, hence stopPropagation below.
    <div className="wizard-overlay" onClick={handleClose}>
      <div className="wizard-modal" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className="wizard-modal__close"
          onClick={handleClose}
          aria-label="Close trip wizard"
        >
          ✕
        </button>

        <WizardProgressBar currentStep={stepIndex} totalSteps={TOTAL_STEPS} />

        <div className="wizard-modal__body">{renderCurrentStep()}</div>

        <div className="wizard-modal__footer">
          {stepIndex > 0 && (
            <Button variant="secondary" onClick={goToPreviousStep}>
              Back
            </Button>
          )}

          {isReviewStep ? (
            <Button onClick={handleGenerateTrip}>Generate My Trip</Button>
          ) : (
            <Button onClick={goToNextStep} disabled={!canGoNext}>
              Next
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default TripWizard;
