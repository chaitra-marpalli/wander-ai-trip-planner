import "./Button.css";

/*
  Button.jsx — a single reusable button used across the ENTIRE app
  (Hero's "Plan My Trip", the wizard's "Next"/"Back", the dashboard's
  "Plan Another Trip", the contact form's "Send", etc).

  Instead of writing raw <button className="..."> everywhere with
  slightly different styles, every part of the app imports this one
  component and just changes its `variant` / `size` props.
*/
function Button({
  children,
  onClick,
  type = "button",
  variant = "primary", // "primary" | "secondary" | "ghost"
  size = "md", // "sm" | "md" | "lg"
  disabled = false,
  fullWidth = false,
}) {
  // Build the className string from the props. Filter(Boolean) removes
  // any empty strings (e.g. when fullWidth is false).
  const className = [
    "btn",
    `btn--${variant}`,
    `btn--${size}`,
    fullWidth ? "btn--full" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button type={type} className={className} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export default Button;
