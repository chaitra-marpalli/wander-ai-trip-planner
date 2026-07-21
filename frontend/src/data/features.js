/*
  features.js
  -----------
  The "what this app does" glass cards on the Home page. `to` is
  optional — only set for the one feature that maps to a real existing
  route (My Places), reusing that route rather than linking anywhere new.
*/
export const FEATURES = [
  {
    id: "ai-itinerary",
    label: "AI Itinerary",
    description: "A complete day-by-day plan generated in seconds.",
    icon: "✨",
  },
  {
    id: "hotels",
    label: "Hotels",
    description: "Hand-picked stays that match your budget and style.",
    icon: "🏨",
  },
  {
    id: "maps",
    label: "Maps",
    description: "Jump straight into directions for every destination.",
    icon: "🗺️",
  },
  {
    id: "budget",
    label: "Budget Planning",
    description: "Clear cost estimates so there are no surprises.",
    icon: "💰",
  },
  {
    id: "weather",
    label: "Weather",
    description: "Know what to expect before you pack your bags.",
    icon: "🌤️",
  },
  {
    id: "packing",
    label: "Packing List",
    description: "A tailored checklist for your trip and climate.",
    icon: "🎒",
  },
  {
    id: "saved-trips",
    label: "Saved Trips",
    description: "Revisit and manage every place you've saved.",
    icon: "❤️",
    to: "/my-places",
  },
];
