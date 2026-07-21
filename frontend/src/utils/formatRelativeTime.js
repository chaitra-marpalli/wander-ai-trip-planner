/*
  formatRelativeTime(isoString)
  ------------------------------
  Turns a timestamp into "Just now" / "3 days ago" / "2 months ago"
  style text — used by SavedTripCard to show when a trip was generated,
  since trip_history has no real travel date to show instead.
*/
export function formatRelativeTime(isoString) {
  if (!isoString) return "";

  const then = new Date(isoString).getTime();
  const now = Date.now();
  const diffSeconds = Math.max(0, Math.floor((now - then) / 1000));

  const UNITS = [
    { seconds: 31536000, label: "year" },
    { seconds: 2592000, label: "month" },
    { seconds: 604800, label: "week" },
    { seconds: 86400, label: "day" },
    { seconds: 3600, label: "hour" },
    { seconds: 60, label: "minute" },
  ];

  for (const unit of UNITS) {
    const count = Math.floor(diffSeconds / unit.seconds);
    if (count >= 1) {
      return `${count} ${unit.label}${count > 1 ? "s" : ""} ago`;
    }
  }

  return "Just now";
}
