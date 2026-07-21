import WizardStepLayout from "../WizardStepLayout";

// Question: Destination — a simple free-text input.
function DestinationStep({ value, onChange }) {
  return (
    <WizardStepLayout title="Where do you want to go?" subtitle="Tell us your dream destination.">
      <input
        type="text"
        className="wizard-text-input"
        placeholder="e.g., Bali, Paris, Switzerland..."
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoFocus
      />
      <p className="wizard-step__hint">
        📍 Not sure? You can explore popular destinations on the home page.
      </p>
    </WizardStepLayout>
  );
}

export default DestinationStep;
