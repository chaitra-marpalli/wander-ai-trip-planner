/*
  features.js
  -----------
  The "what this app does" strip on the Home page — each maps to a
  real, existing feature (AI generation, saved places, per-attraction
  Google Maps links, the PDF export button, and the Dashboard's
  packing/travel/emergency tips). `to` is optional — only set for the
  one feature that maps to a real existing route (My Places), reusing
  that route rather than linking anywhere new.
*/
export const FEATURES = [
  {
    id: "ai-powered",
    label: "AI Powered",
    description: "Smart itineraries just for you",
    icon: "✨",
  },
  {
    id: "save-organize",
    label: "Save & Organize",
    description: "Keep all your trips in one place",
    icon: "🤍",
    to: "/my-places",
  },
  {
    id: "maps-navigation",
    label: "Maps & Navigation",
    description: "Get directions & explore with maps",
    icon: "🗺️",
  },
  {
    id: "export-share",
    label: "Export & Share",
    description: "Download PDF & share your plans",
    icon: "⬇️",
  },
  {
    id: "travel-support",
    label: "Travel Support",
    description: "Tips, packing, emergency & more",
    icon: "🎧",
  },
];
