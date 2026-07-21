import "./WizardProgressBar.css";

/*
  WizardProgressBar.jsx — a segmented dot+line indicator (dot per step,
  connected by a line that fills in as you progress). Still a "dumb"
  display component: it takes numbers in, renders dots/lines out. All
  the step-tracking logic lives in TripWizard.jsx, not here. The "Step
  X of Y" text lives in TripWizard's header row instead of in here now,
  so this component is purely the visual track.
*/
function WizardProgressBar({ currentStep, totalSteps }) {
  return (
    <div
      className="wizard-progress"
      role="progressbar"
      aria-valuenow={currentStep + 1}
      aria-valuemin={1}
      aria-valuemax={totalSteps}
      aria-label={`Step ${currentStep + 1} of ${totalSteps}`}
    >
      {Array.from({ length: totalSteps }).map((_, index) => (
        <div className="wizard-progress__segment" key={index}>
          <span
            className={[
              "wizard-progress__dot",
              index < currentStep && "wizard-progress__dot--done",
              index === currentStep && "wizard-progress__dot--current",
            ]
              .filter(Boolean)
              .join(" ")}
          />
          {index < totalSteps - 1 && (
            <span
              className={[
                "wizard-progress__line",
                index < currentStep && "wizard-progress__line--done",
              ]
                .filter(Boolean)
                .join(" ")}
            />
          )}
        </div>
      ))}
    </div>
  );
}

export default WizardProgressBar;
