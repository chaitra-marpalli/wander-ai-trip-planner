import {
  BUDGET_LABELS,
  TRAVEL_STYLE_LABELS,
  INTEREST_LABELS,
  STAY_LABELS,
} from "../data/optionLabels.js";

// Looks up a human-readable label for an id, falling back to the raw
// id itself if it's somehow not in our map (safer than crashing).
function labelFor(map, id) {
  return map[id] || id;
}

/*
  buildTripPrompt(answers)
  -------------------------
  Turns the wizard's raw answers object into a natural-language prompt
  for Gemini. We keep the actual JSON SHAPE requirement out of this
  text — that's enforced separately via `responseSchema` (see
  tripSchema.js) so the model can't ignore it by forgetting a sentence
  in the prompt. This prompt only needs to describe the TRAVEL request.
*/
// The wizard detects the destination's country before generation (see
// the /api/location/detect endpoint) and sends the result along as
// `answers.currency`. Every price mentioned anywhere in the response
// (estimatedBudget, hotel/restaurant priceRange) must use THIS
// currency — otherwise a user who picked a ₹25,000-₹50,000 budget
// tier could get hotel prices quoted back in dollars, which would be
// a jarring inconsistency.
const CURRENCY_INSTRUCTIONS = {
  INR: "All prices anywhere in your response (estimatedBudget, hotel priceRange, restaurant priceRange) MUST be in Indian Rupees, using the ₹ symbol.",
  USD: "All prices anywhere in your response (estimatedBudget, hotel priceRange, restaurant priceRange) MUST be in US Dollars, using the $ symbol.",
};

export function buildTripPrompt(answers) {
  const { destination, days, travellers, budget, travelStyle, interests, stayPreference, currency } = answers;

  const interestLabels = (interests || [])
    .map((id) => labelFor(INTEREST_LABELS, id))
    .join(", ");

  // Defaults to USD phrasing if currency detection didn't run for some
  // reason — keeps trip generation working even without it.
  const currencyInstruction = CURRENCY_INSTRUCTIONS[currency] || CURRENCY_INSTRUCTIONS.USD;

  return `
You are an expert travel planner. Create a complete, realistic trip plan for
the request below. Use real, well-known hotels, restaurants, and attractions
for this destination — do not invent fictional places.

Destination: ${destination}
Trip length: ${days} day(s)
Number of travellers: ${travellers}
Budget: ${labelFor(BUDGET_LABELS, budget)}
Travel style: ${labelFor(TRAVEL_STYLE_LABELS, travelStyle)}
Interests: ${interestLabels || "no particular preference"}
Preferred accommodation type: ${labelFor(STAY_LABELS, stayPreference)}

Requirements:
- The day-wise itinerary must have exactly ${days} entries, one per day, each with at least 2 activities.
- Recommend hotels and stays that match the requested accommodation type and budget.
- Recommend restaurants that fit the traveller's interests where relevant.
- ${currencyInstruction}
- Also include: the local currency's full name (e.g. "Indian Rupee (₹)"), the main local language, the local time zone (e.g. "India Standard Time (UTC+5:30)"), and 2-4 relevant local emergency phone numbers (e.g. police, ambulance) if you're confident about them for this destination.
- If you are not confident about current weather conditions or emergency numbers for this specific destination, omit those fields entirely rather than guessing.
- Keep all text concise and practical — this will be displayed in a mobile-friendly app, not read as an essay.
`.trim();
}
