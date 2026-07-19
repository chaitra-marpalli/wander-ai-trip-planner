import { detectDestinationCountry } from "../services/locationService.js";

/*
  GET /api/location/detect?destination=...
  ------------------------------------------
  Used by the wizard's Budget step to decide whether to show INR or
  USD ranges. Unlike trip generation, a failure here should NEVER block
  the user from continuing the wizard — currency detection is a nice-
  to-have, not a hard requirement. So on failure we still respond 200
  with a safe USD default instead of an error the frontend would need
  its own retry UI for.
*/
export async function detectLocation(req, res) {
  const destination = req.query.destination?.trim();

  if (!destination) {
    return res.status(400).json({
      error: true,
      code: "VALIDATION_ERROR",
      message: "A destination is required.",
    });
  }

  try {
    const result = await detectDestinationCountry(destination);
    return res.status(200).json({ error: false, data: result });
  } catch (error) {
    console.error("[detectLocation] Falling back to USD:", error.message);
    return res.status(200).json({
      error: false,
      data: { country: null, currency: "USD" },
    });
  }
}
