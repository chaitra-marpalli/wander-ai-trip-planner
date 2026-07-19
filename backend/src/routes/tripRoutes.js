import { Router } from "express";
import { generateTrip } from "../controllers/tripController.js";

const router = Router();

// POST /api/trip/generate — the only endpoint this app needs so far.
router.post("/generate", generateTrip);

export default router;
