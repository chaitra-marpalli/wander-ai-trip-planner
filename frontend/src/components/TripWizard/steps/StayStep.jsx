import OptionCard from "../../OptionCard/OptionCard";
import WizardStepLayout from "../WizardStepLayout";
import { STAY_OPTIONS } from "../../../data/wizardOptions";

// Question 7: Stay Preference — single select.
function StayStep({ value, onChange }) {
  return (
    <WizardStepLayout title="Where would you like to stay?" subtitle="Pick your preferred stay type">
      <div className="wizard-step__options-grid">
        {STAY_OPTIONS.map((stay) => (
          <OptionCard
            key={stay.id}
            icon={stay.icon}
            label={stay.label}
            selected={value === stay.id}
            onClick={() => onChange(stay.id)}
          />
        ))}
      </div>
    </WizardStepLayout>
  );
}

export default StayStep;
