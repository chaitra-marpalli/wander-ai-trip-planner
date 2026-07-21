import WizardStepLayout from "../WizardStepLayout";
import {
  getBudgetRanges,
  TRAVEL_STYLES,
  INTEREST_OPTIONS,
  STAY_OPTIONS,
} from "../../../data/wizardOptions";

// Answers store lightweight ids (e.g. "luxury"), not display text.
// This helper looks up the human-readable label for a given id.
function labelFor(list, id) {
  const match = list.find((item) => item.id === id);
  return match ? `${match.icon} ${match.label}` : "—";
}

// Step indices here must match TripWizard.jsx's STEP_* constants —
// this is what "Edit" jumps back to for each row.
const STEP_DESTINATION = 1;
const STEP_DAYS = 2;
const STEP_BUDGET = 3;
const STEP_TRAVEL_STYLE = 4;
const STEP_TRAVELLERS = 5;
const STEP_INTERESTS = 6;
const STEP_STAY = 7;

// Final step: show everything the user picked before generating the trip.
// `onEditStep` lets clicking a row jump straight back to that question.
function ReviewStep({ answers, currency, onEditStep }) {
  const rows = [
    { label: "Destination", value: answers.destination || "—", stepIndex: STEP_DESTINATION },
    { label: "Days", value: `${answers.days} day${answers.days > 1 ? "s" : ""}`, stepIndex: STEP_DAYS },
    { label: "Budget", value: labelFor(getBudgetRanges(currency), answers.budget), stepIndex: STEP_BUDGET },
    {
      label: "Travel Style",
      value: labelFor(TRAVEL_STYLES, answers.travelStyle),
      stepIndex: STEP_TRAVEL_STYLE,
    },
    {
      label: "Travellers",
      value: `${answers.travellers} traveller${answers.travellers > 1 ? "s" : ""}`,
      stepIndex: STEP_TRAVELLERS,
    },
    {
      label: "Interests",
      value: answers.interests.map((id) => labelFor(INTEREST_OPTIONS, id)).join(", ") || "—",
      stepIndex: STEP_INTERESTS,
    },
    {
      label: "Stay Preference",
      value: labelFor(STAY_OPTIONS, answers.stayPreference),
      stepIndex: STEP_STAY,
    },
  ];

  return (
    <WizardStepLayout title="Review your trip" subtitle="Double-check before we plan it">
      <ul className="wizard-review">
        {rows.map((row) => (
          <li key={row.label} className="wizard-review__row">
            <span className="wizard-review__label">{row.label}</span>
            <span className="wizard-review__value">{row.value}</span>
            <button
              type="button"
              className="wizard-review__edit"
              onClick={() => onEditStep(row.stepIndex)}
            >
              Edit
            </button>
          </li>
        ))}
      </ul>
    </WizardStepLayout>
  );
}

export default ReviewStep;
