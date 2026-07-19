import NumberStepper from "../../NumberStepper/NumberStepper";
import WizardStepLayout from "../WizardStepLayout";

// Question 3: Number of Travellers — same NumberStepper, different limits.
function TravellersStep({ value, onChange }) {
  return (
    <WizardStepLayout title="How many travellers?" subtitle="Including yourself">
      <NumberStepper value={value} onChange={onChange} min={1} max={20} />
    </WizardStepLayout>
  );
}

export default TravellersStep;
