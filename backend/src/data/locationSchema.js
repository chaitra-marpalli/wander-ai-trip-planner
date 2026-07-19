import { Type } from "@google/genai";

// A deliberately tiny schema — this call only needs to answer one
// question (is this destination in India?), so the response should
// stay small and fast rather than mirroring the full trip schema.
export const LOCATION_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    country: { type: Type.STRING },
    isIndia: { type: Type.BOOLEAN },
  },
  required: ["country", "isIndia"],
};
