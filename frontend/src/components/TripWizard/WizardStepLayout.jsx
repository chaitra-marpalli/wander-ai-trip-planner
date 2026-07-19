import "./WizardStepLayout.css";

/*
  WizardStepLayout.jsx — every single question (Destination, Days,
  Budget, etc.) shares the exact same shape: a title, an optional
  subtitle, and some input below it. Rather than repeating that markup
  in all 7 step files, each step wraps its unique input in this layout.
*/
function WizardStepLayout({ title, subtitle, children }) {
  return (
    <div className="wizard-step">
      <h2 className="wizard-step__title">{title}</h2>
      {subtitle && <p className="wizard-step__subtitle">{subtitle}</p>}
      <div className="wizard-step__content">{children}</div>
    </div>
  );
}

export default WizardStepLayout;
