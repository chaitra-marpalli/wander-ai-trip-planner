import { useEffect, useRef, useState } from "react";
import { useDestinationCurrency } from "../../hooks/useDestinationCurrency";
import { getDestinationImage } from "../../services/imageService";
import { getBudgetRanges, INTEREST_OPTIONS } from "../../data/wizardOptions";
import WizardProgressBar from "./WizardProgressBar";
import IntroStep from "./steps/IntroStep";
import DestinationStep from "./steps/DestinationStep";
import DaysStep from "./steps/DaysStep";
import TravellersStep from "./steps/TravellersStep";
import BudgetStep from "./steps/BudgetStep";
import TravelStyleStep from "./steps/TravelStyleStep";
import InterestsStep from "./steps/InterestsStep";
import StayStep from "./steps/StayStep";
import ReviewStep from "./steps/ReviewStep";
import "./TripWizard.css";

// Step indices — named instead of magic numbers since they're
// referenced from several places (validity checks, skip defaults,
// the render switch, ReviewStep's "edit" links).
const STEP_INTRO = 0;
const STEP_DESTINATION = 1;
const STEP_DAYS = 2;
const STEP_BUDGET = 3;
const STEP_TRAVEL_STYLE = 4;
const STEP_TRAVELLERS = 5;
const STEP_INTERESTS = 6;
const STEP_STAY = 7;
const STEP_REVIEW = 8;
const TOTAL_STEPS = 9;

const INITIAL_ANSWERS = {
  destination: "",
  days: 3,
  travellers: 1,
  budget: "",
  travelStyle: "",
  interests: [],
  stayPreference: "",
};

// Whether the answer for that step index is "complete enough" to allow
// clicking Next. Steps with a NumberStepper (Days/Travellers) are
// always valid since that control never has an "unset" state.
function isStepValid(stepIndex, answers) {
  switch (stepIndex) {
    case STEP_DESTINATION:
      return answers.destination.trim().length > 0;
    case STEP_BUDGET:
      return answers.budget !== "";
    case STEP_TRAVEL_STYLE:
      return answers.travelStyle !== "";
    case STEP_INTERESTS:
      return answers.interests.length > 0;
    case STEP_STAY:
      return answers.stayPreference !== "";
    default:
      return true; // intro, days, travellers, review
  }
}

/*
  TripWizard.jsx — the multi-step modal.

  Props:
  - isOpen: whether the modal should render at all
  - onClose: called when the user closes/cancels the wizard
  - onGenerate: called with the final answers object when the user
    clicks "Generate My Trip" on the review screen
  - initialDestination: optional starting value for the destination
    field (see Home.jsx's hero search box)
*/
function TripWizard({ isOpen, onClose, onGenerate, initialDestination = "" }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState(INITIAL_ANSWERS);
  const [backgroundImage, setBackgroundImage] = useState(null);
  const [isBackgroundPhotoVisible, setIsBackgroundPhotoVisible] = useState(false);

  // Detects which currency the Budget step should show, based on the
  // destination typed so far (debounced — see the hook itself).
  const { currency } = useDestinationCurrency(answers.destination);

  // One ambient background photo for the whole flow (not per-step —
  // the reference design uses the same scene throughout), fetched via
  // the same getDestinationImage pipeline used everywhere else in the
  // app. A generic query since this is mood/atmosphere, not tied to
  // whatever destination the user eventually types.
  useEffect(() => {
    let isCancelled = false;
    getDestinationImage("scenic travel adventure sunset mountains").then((result) => {
      if (!isCancelled) setBackgroundImage(result);
    });
    return () => {
      isCancelled = true;
    };
  }, []);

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
    setStepIndex((current) => Math.min(current + 1, STEP_REVIEW));
  }

  function goToPreviousStep() {
    setStepIndex((current) => Math.max(current - 1, 0));
  }

  // Fills in a sensible default for whichever field belongs to the
  // CURRENT step (only if it's still empty) and advances — lets a
  // user bypass a question without leaving the backend a required
  // field it would reject. Destination has no Skip button at all (see
  // the footer below) since there's no safe default for it.
  function handleSkip() {
    setAnswers((previous) => {
      const next = { ...previous };
      if (stepIndex === STEP_BUDGET && !next.budget) {
        next.budget = getBudgetRanges(currency)[0].id;
      }
      if (stepIndex === STEP_TRAVEL_STYLE && !next.travelStyle) {
        next.travelStyle = "comfort";
      }
      if (stepIndex === STEP_INTERESTS && next.interests.length === 0) {
        next.interests = [INTEREST_OPTIONS[0].id];
      }
      if (stepIndex === STEP_STAY && !next.stayPreference) {
        next.stayPreference = "hotel";
      }
      return next;
    });
    goToNextStep();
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
      case STEP_INTRO:
        return <IntroStep />;
      case STEP_DESTINATION:
        return (
          <DestinationStep
            value={answers.destination}
            onChange={(value) => updateAnswer("destination", value)}
          />
        );
      case STEP_DAYS:
        return <DaysStep value={answers.days} onChange={(value) => updateAnswer("days", value)} />;
      case STEP_BUDGET:
        return (
          <BudgetStep
            value={answers.budget}
            currency={currency}
            onChange={(value) => updateAnswer("budget", value)}
          />
        );
      case STEP_TRAVEL_STYLE:
        return (
          <TravelStyleStep
            value={answers.travelStyle}
            onChange={(value) => updateAnswer("travelStyle", value)}
          />
        );
      case STEP_TRAVELLERS:
        return (
          <TravellersStep
            value={answers.travellers}
            onChange={(value) => updateAnswer("travellers", value)}
          />
        );
      case STEP_INTERESTS:
        return <InterestsStep selected={answers.interests} onToggle={toggleInterest} />;
      case STEP_STAY:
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

  const canGoNext = isStepValid(stepIndex, answers);
  const isIntro = stepIndex === STEP_INTRO;
  const isReview = stepIndex === STEP_REVIEW;
  const isLoadingBackground = backgroundImage === null;

  return (
    // Clicking the dark backdrop closes the wizard. Clicking inside the
    // modal card itself must NOT close it, hence stopPropagation below.
    <div className="wizard-overlay" onClick={handleClose}>
      <div className="wizard-modal" onClick={(event) => event.stopPropagation()}>
        <div
          className={`wizard-modal__bg ${isLoadingBackground ? "wizard-modal__bg--shimmer" : ""}`}
          aria-hidden="true"
        />
        {backgroundImage?.url && (
          <img
            src={backgroundImage.url}
            alt=""
            className={`wizard-modal__bg-photo ${
              isBackgroundPhotoVisible ? "wizard-modal__bg-photo--visible" : ""
            }`}
            decoding="async"
            aria-hidden="true"
            onLoad={() => setIsBackgroundPhotoVisible(true)}
          />
        )}
        <div className="wizard-modal__scrim" aria-hidden="true" />

        <button
          type="button"
          className="wizard-modal__close"
          onClick={handleClose}
          aria-label="Close trip wizard"
        >
          ✕
        </button>

        <div className="wizard-modal__inner">
          {!isIntro && (
            <div className="wizard-modal__header">
              <button type="button" className="wizard-modal__back" onClick={goToPreviousStep}>
                ← Back
              </button>
              <span className="wizard-modal__step-label">
                {isReview ? "Review" : `Step ${stepIndex} of ${TOTAL_STEPS - 2}`}
              </span>
            </div>
          )}

          {!isIntro && (
            <WizardProgressBar currentStep={stepIndex - 1} totalSteps={TOTAL_STEPS - 1} />
          )}

          <div className="wizard-modal__body">{renderCurrentStep()}</div>

          <div className="wizard-modal__footer">
            <div className="wizard-modal__footer-right">
              {isIntro && (
                <>
                  <button
                    type="button"
                    className="wizard-btn wizard-btn--secondary"
                    onClick={goToNextStep}
                  >
                    Skip All
                  </button>
                  <button type="button" className="wizard-btn wizard-btn--primary" onClick={goToNextStep}>
                    Start Planning →
                  </button>
                </>
              )}

              {!isIntro && !isReview && (
                <>
                  {stepIndex !== STEP_DESTINATION && (
                    <button
                      type="button"
                      className="wizard-btn wizard-btn--secondary"
                      onClick={handleSkip}
                    >
                      Skip
                    </button>
                  )}
                  <button
                    type="button"
                    className="wizard-btn wizard-btn--primary"
                    onClick={goToNextStep}
                    disabled={!canGoNext}
                  >
                    Next →
                  </button>
                </>
              )}

              {isReview && (
                <button
                  type="button"
                  className="wizard-btn wizard-btn--primary"
                  onClick={handleGenerateTrip}
                >
                  Generate My Trip ✨
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TripWizard;
