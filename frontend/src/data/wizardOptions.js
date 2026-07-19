/*
  wizardOptions.js
  ----------------
  All the "pick one of these" lists used by the Trip Wizard, kept in one
  place instead of scattered across step components. If the interests
  list ever needs a new option, this is the only file that changes —
  the InterestsStep component just maps over whatever is here.
*/

// Two separate budget tier sets — which one the wizard shows depends
// on the detected destination currency (see hooks/useDestinationCurrency.js).
// Ids are prefixed "inr-"/"usd-" so a budget answer from one set is
// never mistaken for the other, even if a currency change happens
// mid-wizard (see TripWizard.jsx, which resets the answer when that happens).
export const BUDGET_RANGES_INR = [
  { id: "inr-under-10000", label: "Under ₹10,000", icon: "🪙" },
  { id: "inr-10000-25000", label: "₹10,000 – ₹25,000", icon: "💵" },
  { id: "inr-25000-50000", label: "₹25,000 – ₹50,000", icon: "💳" },
  { id: "inr-50000-plus", label: "₹50,000+", icon: "💎" },
];

export const BUDGET_RANGES_USD = [
  { id: "usd-under-500", label: "Under $500", icon: "🪙" },
  { id: "usd-500-1000", label: "$500 – $1,000", icon: "💵" },
  { id: "usd-1000-2500", label: "$1,000 – $2,500", icon: "💳" },
  { id: "usd-2500-plus", label: "$2,500+", icon: "💎" },
];

// Small helper so callers don't need an if/else at every usage site.
export function getBudgetRanges(currency) {
  return currency === "INR" ? BUDGET_RANGES_INR : BUDGET_RANGES_USD;
}

export const TRAVEL_STYLES = [
  { id: "budget", label: "Budget", description: "Save money, focus on essentials", icon: "🎒" },
  { id: "comfort", label: "Comfort", description: "Balanced comfort and value", icon: "🛋️" },
  { id: "luxury", label: "Luxury", description: "Premium experiences throughout", icon: "✨" },
];

export const INTEREST_OPTIONS = [
  { id: "food", label: "Food", icon: "🍜" },
  { id: "nature", label: "Nature", icon: "🌿" },
  { id: "adventure", label: "Adventure", icon: "🧗" },
  { id: "beaches", label: "Beaches", icon: "🏖️" },
  { id: "history", label: "History", icon: "🏛️" },
  { id: "shopping", label: "Shopping", icon: "🛍️" },
  { id: "nightlife", label: "Nightlife", icon: "🌃" },
];

export const STAY_OPTIONS = [
  { id: "hotel", label: "Hotel", icon: "🏨" },
  { id: "resort", label: "Resort", icon: "🏝️" },
  { id: "hostel", label: "Hostel", icon: "🛏️" },
  { id: "villa", label: "Villa", icon: "🏡" },
];
