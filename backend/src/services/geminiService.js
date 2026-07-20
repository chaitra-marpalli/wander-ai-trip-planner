import { getGeminiClient, GEMINI_MODEL_NAME } from "./geminiClient.js";
import { withTimeout } from "../utils/withTimeout.js";
import { TRIP_RESPONSE_SCHEMA } from "../data/tripSchema.js";

const REQUEST_TIMEOUT_MS = 25000;

/*
  generateTripPlan(promptText)
  -----------------------------
  Calls Gemini and returns a parsed JavaScript object matching
  TRIP_RESPONSE_SCHEMA. Every failure mode is caught and re-thrown as
  an Error with a `.code` the controller can map to an HTTP status:
    - TIMEOUT          the request took too long
    - NETWORK_ERROR     couldn't reach Gemini at all (DNS, connection, API error)
    - EMPTY_RESPONSE    Gemini responded but with no text
    - INVALID_JSON      Gemini responded but the text wasn't parseable JSON
  This function never lets an error escape un-tagged, so the controller
  never has to guess what went wrong.
*/
export async function generateTripPlan(promptText) {
  const client = getGeminiClient();

  let response;
  try {
    response = await withTimeout(
      client.models.generateContent({
        model: GEMINI_MODEL_NAME,
        contents: promptText,
        config: {
          responseMimeType: "application/json",
          responseSchema: TRIP_RESPONSE_SCHEMA,
        },
      }),
      REQUEST_TIMEOUT_MS,
      "The AI request took too long to respond"
    );
  } catch (error) {
    if (error.code === "TIMEOUT") throw error;

    // The generic NETWORK_ERROR thrown below is what the frontend
    // sees (deliberately vague — never leak raw provider errors to
    // end users). The ACTUAL reason lives here, in the server log
    // only, so it's the first thing to check when trip generation
    // fails but the real cause is a Gemini-side error (bad key,
    // quota, model overloaded, etc.) rather than a real network
    // outage.
    console.error("[generateTripPlan] Gemini call failed:", error.message);
    console.error(error);

    const networkError = new Error("Could not reach the AI service");
    networkError.code = "NETWORK_ERROR";
    networkError.cause = error;
    throw networkError;
  }

  const rawText = response.text;

  if (!rawText || rawText.trim().length === 0) {
    const emptyError = new Error("The AI returned an empty response");
    emptyError.code = "EMPTY_RESPONSE";
    throw emptyError;
  }

  try {
    return JSON.parse(rawText);
  } catch (parseError) {
    const invalidJsonError = new Error("The AI returned a response that wasn't valid JSON");
    invalidJsonError.code = "INVALID_JSON";
    invalidJsonError.cause = parseError;
    throw invalidJsonError;
  }
}
