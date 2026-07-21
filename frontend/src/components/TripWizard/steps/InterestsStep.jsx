import OptionCard from "../../OptionCard/OptionCard";
import WizardStepLayout from "../WizardStepLayout";
import { INTEREST_OPTIONS } from "../../../data/wizardOptions";

// Interests — MULTIPLE selections allowed.
// `selected` is an array of interest ids; `onToggle` adds/removes one.
function InterestsStep({ selected, onToggle }) {
  return (
    <WizardStepLayout
      title="What are you interested in?"
      subtitle="Select all that apply. This helps us personalize your itinerary."
    >
      <div className="wizard-step__options-grid">
        {INTEREST_OPTIONS.map((interest) => (
          <OptionCard
            key={interest.id}
            icon={interest.icon}
            label={interest.label}
            selected={selected.includes(interest.id)}
            onClick={() => onToggle(interest.id)}
          />
        ))}
      </div>
    </WizardStepLayout>
  );
}

export default InterestsStep;
