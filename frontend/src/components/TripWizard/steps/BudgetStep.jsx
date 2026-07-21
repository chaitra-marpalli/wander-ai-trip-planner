import OptionCard from "../../OptionCard/OptionCard";
import WizardStepLayout from "../WizardStepLayout";
import { getBudgetRanges } from "../../../data/wizardOptions";

// Question 4: Budget — single select from predefined ranges. Which
// ranges are shown depends on `currency` ("INR" for India, "USD"
// otherwise), detected live from the destination typed in Question 1
// (see hooks/useDestinationCurrency.js) — this is why the subtitle
// says "detected automatically" rather than naming a specific currency.
function BudgetStep({ value, currency, onChange }) {
  const budgetRanges = getBudgetRanges(currency);

  return (
    <WizardStepLayout
      title="What's your budget range?"
      subtitle="This helps us suggest the best options for you."
    >
      <div className="wizard-step__options-grid">
        {budgetRanges.map((range) => (
          <OptionCard
            key={range.id}
            icon={range.icon}
            label={range.label}
            description={range.description}
            selected={value === range.id}
            onClick={() => onChange(range.id)}
          />
        ))}
      </div>
    </WizardStepLayout>
  );
}

export default BudgetStep;
