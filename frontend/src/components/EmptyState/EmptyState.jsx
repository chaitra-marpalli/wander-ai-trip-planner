import { Link } from "react-router-dom";
import "./EmptyState.css";

/*
  EmptyState.jsx — a generic "nothing here yet" message, built once so
  any page that can be empty (My Places today, potentially others
  later) shows the same friendly pattern: icon, title, message, and an
  optional call-to-action link.

  It renders a plain <Link> styled with the same ".btn" classes from
  Button.css rather than the <Button> component itself, because Button
  always renders a real <button> (for onClick handlers) — here we need
  actual navigation to another route, which is what <Link> is for.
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
        <Link to={actionTo} className="btn btn--primary btn--md">
          {actionLabel}
        </Link>
      )}
    </div>
  );
}

export default EmptyState;
