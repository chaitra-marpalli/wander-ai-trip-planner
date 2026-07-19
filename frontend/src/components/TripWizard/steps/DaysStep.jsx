import NumberStepper from "../../NumberStepper/NumberStepper";
import WizardStepLayout from "../WizardStepLayout";

// Question 2: Number of Days — reuses the generic NumberStepper.
function DaysStep({ value, onChange }) {
  return (
    <WizardStepLayout title="How many days is your trip?" subtitle="1 to 30 days">
      <NumberStepper value={value} onChange={onChange} min={1} max={30} />
    </WizardStepLayout>
  );
}

export default DaysStep;
