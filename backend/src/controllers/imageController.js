import { getDestinationImage } from "../services/imageService.js";

/*
  GET /api/image/search?destination=...
  ----------------------------------------
  Always responds 200 — a missing photo is not a request failure, it's
  a normal, expected outcome the frontend already has a visual fallback
  for. Only a genuinely malformed request (no destination at all) gets
  a 400.
*/
export async function searchImage(req, res) {
  const destination = req.query.destination?.trim();

  if (!destination) {
    return res.status(400).json({
      error: true,
      code: "VALIDATION_ERROR",
      message: "A destination is required.",
    });
  }

  const image = await getDestinationImage(destination);
  return res.status(200).json({ error: false, data: image });
}
