import NumberStepper from "../../NumberStepper/NumberStepper";
import WizardStepLayout from "../WizardStepLayout";

// Question 3: Number of Travellers — same NumberStepper, different limits.
function TravellersStep({ value, onChange }) {
  return (
    <WizardStepLayout title="Who's traveling?" subtitle="Select the number of travelers joining you.">
      <NumberStepper value={value} onChange={onChange} min={1} max={20} />
    </WizardStepLayout>
  );
}

export default TravellersStep;
