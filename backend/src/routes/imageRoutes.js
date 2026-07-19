import { Router } from "express";
import { searchImage } from "../controllers/imageController.js";

const router = Router();

router.get("/search", searchImage);

export default router;
