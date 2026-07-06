import express from "express";

import { protect } from "../middlewares/authMiddleware.js";

import { getAnalytics } from "../controllers/analyticsController.js";


const router = express.Router();


router.get("/dashboard", protect, getAnalytics);


export default router;