import { Link } from "react-router-dom";
import "./EmptyState.css";

/*
  EmptyState.jsx — a generic "nothing here yet" message. Currently only
  used by My Places, so it's styled with the same always-dark ".ott-landing"
  tokens as that page rather than the global light/dark theme.

  Renders a plain <Link> (not the shared <Button>) since we need actual
  navigation to another route — styled with its own scoped class
  instead of Button.css's classes, since those use the app's global
  indigo palette, which would clash with this component's coral theme.
*/
function EmptyState({ icon, title, message, actionLabel, actionTo }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon" aria-hidden="true">
        {icon}
      </span>
      <h2 className="empty-state__title">{title}</h2>
      <p className="empty-state__message">{message}</p>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="empty-state__action">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default EmptyState;
