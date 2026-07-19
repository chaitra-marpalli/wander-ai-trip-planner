import WizardStepLayout from "../WizardStepLayout";

// Question 1: Destination — a simple free-text input.
function DestinationStep({ value, onChange }) {
  return (
    <WizardStepLayout
      title="Where would you like to go?"
      subtitle="Enter a city, region, or country."
    >
      <input
        type="text"
        className="wizard-text-input"
        placeholder="e.g. Kyoto, Japan"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoFocus
      />
    </WizardStepLayout>
  );
}

export default DestinationStep;
