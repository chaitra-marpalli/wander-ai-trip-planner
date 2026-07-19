import OptionCard from "../../OptionCard/OptionCard";
import WizardStepLayout from "../WizardStepLayout";
import { TRAVEL_STYLES } from "../../../data/wizardOptions";

// Question 5: Travel Style — single select (Budget / Comfort / Luxury).
function TravelStyleStep({ value, onChange }) {
  return (
    <WizardStepLayout title="What's your travel style?" subtitle="This shapes the whole itinerary">
      <div className="wizard-step__options-grid">
        {TRAVEL_STYLES.map((style) => (
          <OptionCard
            key={style.id}
            icon={style.icon}
            label={style.label}
            description={style.description}
            selected={value === style.id}
            onClick={() => onChange(style.id)}
          />
        ))}
      </div>
    </WizardStepLayout>
  );
}

export default TravelStyleStep;
