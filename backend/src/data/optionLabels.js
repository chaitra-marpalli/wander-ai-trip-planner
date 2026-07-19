/*
  optionLabels.js
  ---------------
  The frontend wizard stores compact ids like "luxury" or "2500-5000"
  instead of full text (see frontend/src/data/wizardOptions.js). The
  backend receives those same ids in the request body, but Gemini needs
  a real English prompt — so we keep a small lookup table here to turn
  ids back into readable phrases.

  Note: this intentionally duplicates a few strings from the frontend's
  wizardOptions.js. The backend is a separate Node process/deployment
  from the frontend, so it can't "import" frontend source files across
  that boundary without adding a shared workspace package — overkill for
  a handful of short labels. Duplication here is a deliberate, small
  trade-off for keeping the two apps independent.
*/

// The wizard shows different budget tiers depending on the detected
// destination currency (INR for India, USD elsewhere — see
// frontend/src/data/wizardOptions.js), so ids are prefixed accordingly
// and this map has to cover both sets.
export const BUDGET_LABELS = {
  "inr-under-10000": "Under ₹10,000 total",
  "inr-10000-25000": "₹10,000 to ₹25,000 total",
  "inr-25000-50000": "₹25,000 to ₹50,000 total",
  "inr-50000-plus": "₹50,000 or more total",

  "usd-under-500": "Under $500 total",
  "usd-500-1000": "$500 to $1,000 total",
  "usd-1000-2500": "$1,000 to $2,500 total",
  "usd-2500-plus": "$2,500 or more total",
};

export const TRAVEL_STYLE_LABELS = {
  budget: "Budget (save money, focus on essentials)",
  comfort: "Comfort (balanced comfort and value)",
  luxury: "Luxury (premium experiences throughout)",
};

export const INTEREST_LABELS = {
  food: "Food",
  nature: "Nature",
  adventure: "Adventure",
  beaches: "Beaches",
  history: "History",
  shopping: "Shopping",
  nightlife: "Nightlife",
};

export const STAY_LABELS = {
  hotel: "Hotel",
  resort: "Resort",
  hostel: "Hostel",
  villa: "Villa",
};
