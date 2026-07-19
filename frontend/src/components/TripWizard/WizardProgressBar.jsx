import "./WizardProgressBar.css";

/*
  WizardProgressBar.jsx — the bar across the top of the wizard modal.
  It's a "dumb" display component: it takes numbers in, renders a
  percentage-width bar out. All the step-tracking logic lives in
  TripWizard.jsx, not here.
*/
function WizardProgressBar({ currentStep, totalSteps }) {
  const percent = Math.round(((currentStep + 1) / totalSteps) * 100);

  return (
    <div className="wizard-progress">
      <div
        className="wizard-progress__track"
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="wizard-progress__fill" style={{ width: `${percent}%` }} />
      </div>
      <span className="wizard-progress__label">
        Step {currentStep + 1} of {totalSteps}
      </span>
    </div>
  );
}

export default WizardProgressBar;
