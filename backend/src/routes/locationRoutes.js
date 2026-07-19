import { Router } from "express";
import { detectLocation } from "../controllers/locationController.js";

const router = Router();

router.get("/detect", detectLocation);

export default router;
