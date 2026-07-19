import { Type } from "@google/genai";

/*
  tripSchema.js
  -------------
  This is the MOST important file for reliability. Instead of just
  ASKING Gemini nicely in the prompt to "please return JSON like this",
  we pass this schema as `responseSchema` in the API call. Gemini's
  structured output feature then constrains its own output to match
  this exact shape — so we get valid JSON back close to 100% of the
  time, instead of hoping the model formats things correctly.

  Fields match what the Dashboard needs to render: destination,
  overview, hotels, restaurants, attractions, day-wise itinerary,
  packing tips, travel tips, estimated budget, best time to visit,
  plus a few informational facts (currency, local language, time zone,
  emergency numbers). "weather" and the new informational fields are
  NOT in `required` — Gemini may not always confidently know these for
  every destination, and the frontend shows a plain-language fallback
  ("Weather unavailable", "Not available", etc.) for anything missing
  rather than forcing the model to guess.
*/
export const TRIP_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    destination: { type: Type.STRING },
    overview: { type: Type.STRING },
    bestTimeToVisit: { type: Type.STRING },
    estimatedBudget: { type: Type.STRING },
    weather: { type: Type.STRING },
    currency: { type: Type.STRING },
    localLanguage: { type: Type.STRING },
    timeZone: { type: Type.STRING },
    emergencyNumbers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },

    hotels: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          priceRange: { type: Type.STRING },
        },
        required: ["name", "description", "priceRange"],
      },
    },

    restaurants: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          cuisine: { type: Type.STRING },
          description: { type: Type.STRING },
          priceRange: { type: Type.STRING },
        },
        required: ["name", "cuisine", "description", "priceRange"],
      },
    },

    attractions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING },
        },
        required: ["name", "description", "category"],
      },
    },

    itinerary: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.NUMBER },
          title: { type: Type.STRING },
          activities: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ["day", "title", "activities"],
      },
    },

    packingTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },

    travelTips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: [
    "destination",
    "overview",
    "bestTimeToVisit",
    "estimatedBudget",
    "hotels",
    "restaurants",
    "attractions",
    "itinerary",
    "packingTips",
    "travelTips",
  ],
};
