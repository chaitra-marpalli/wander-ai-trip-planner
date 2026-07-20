import { generateTripPlan } from "../services/geminiService.js";
import { buildTripPrompt } from "../utils/buildPrompt.js";

// Maps our internal error codes to the HTTP status the frontend should
// see. 502/504 (not 500) for AI-provider issues signals "the problem
// is upstream, not this server" — useful information for debugging.
const ERROR_STATUS_MAP = {
  VALIDATION_ERROR: 400,
  TIMEOUT: 504,
  NETWORK_ERROR: 502,
  EMPTY_RESPONSE: 502,
  INVALID_JSON: 502,
};

// Checks that every field the wizard is supposed to send actually
// arrived, and looks sane. Returns a list of what's missing/invalid
// so the error message can be specific instead of a generic "bad request".
function findInvalidFields(answers) {
  const invalidFields = [];

  if (!answers?.destination || !answers.destination.trim()) {
    invalidFields.push("destination");
  }
  if (!Number.isInteger(answers?.days) || answers.days < 1) {
    invalidFields.push("days");
  }
  if (!Number.isInteger(answers?.travellers) || answers.travellers < 1) {
    invalidFields.push("travellers");
  }
  if (!answers?.budget) invalidFields.push("budget");
  if (!answers?.travelStyle) invalidFields.push("travelStyle");
  if (!Array.isArray(answers?.interests) || answers.interests.length === 0) {
    invalidFields.push("interests");
  }
  if (!answers?.stayPreference) invalidFields.push("stayPreference");

  return invalidFields;
}

/*
  POST /api/trip/generate
  ------------------------
  This handler is wrapped in try/catch specifically so a Gemini failure
  can NEVER crash the server or leave a request hanging — every path
  either resolves with data or resolves with a structured error, both
  as normal HTTP responses.
*/
export async function generateTrip(req, res) {
  const answers = req.body;

  const invalidFields = findInvalidFields(answers);
  if (invalidFields.length > 0) {
    return res.status(ERROR_STATUS_MAP.VALIDATION_ERROR).json({
      error: true,
      code: "VALIDATION_ERROR",
      message: `Missing or invalid fields: ${invalidFields.join(", ")}`,
    });
  }

  try {
    const prompt = buildTripPrompt(answers);
    const tripPlan = await generateTripPlan(prompt);

    return res.status(200).json({ error: false, data: tripPlan });
  } catch (error) {
    const status = ERROR_STATUS_MAP[error.code] || 500;

    // Log the full error server-side (for us to debug) but only send
    // the safe, user-facing message to the client.
    console.error(`[generateTrip] ${error.code || "UNKNOWN_ERROR"}:`, error.message);
    if (error.cause) {
      console.error("[generateTrip] underlying cause:", error.cause.message || error.cause);
    }

    return res.status(status).json({
      error: true,
      code: error.code || "SERVER_ERROR",
      message: error.message || "Something went wrong while generating your trip.",
    });
  }
}
