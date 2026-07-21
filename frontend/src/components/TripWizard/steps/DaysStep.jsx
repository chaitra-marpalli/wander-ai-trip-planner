import NumberStepper from "../../NumberStepper/NumberStepper";
import WizardStepLayout from "../WizardStepLayout";

// Question 2: Number of Days — reuses the generic NumberStepper.
function DaysStep({ value, onChange }) {
  return (
    <WizardStepLayout
      title="How many days are you planning?"
      subtitle="This helps us plan the perfect itinerary."
    >
      <NumberStepper value={value} onChange={onChange} min={1} max={30} />
    </WizardStepLayout>
  );
}

export default DaysStep;
