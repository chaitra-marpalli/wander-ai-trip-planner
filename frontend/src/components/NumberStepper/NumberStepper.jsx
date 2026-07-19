import "./NumberStepper.css";

/*
  NumberStepper.jsx — a +/- counter, reused for both "Number of Days"
  and "Number of Travellers". It's a "controlled component": it doesn't
  hold its own state, it just displays `value` and calls `onChange`
  when the parent should update it. This keeps the source of truth in
  one place (TripWizard's `answers` state) instead of duplicated here.
*/
function NumberStepper({ value, onChange, min = 1, max = 30 }) {
  function decrease() {
    if (value > min) onChange(value - 1);
  }

  function increase() {
    if (value < max) onChange(value + 1);
  }

  return (
    <div className="number-stepper">
      <button
        type="button"
        className="number-stepper__btn"
        onClick={decrease}
        disabled={value <= min}
        aria-label="Decrease"
      >
        −
      </button>

      <span className="number-stepper__value">{value}</span>

      <button
        type="button"
        className="number-stepper__btn"
        onClick={increase}
        disabled={value >= max}
        aria-label="Increase"
      >
        +
      </button>
    </div>
  );
}

export default NumberStepper;
