import express from "express";
import { registerOrganization } from "../controllers/organizationController.js";

const router = express.Router();

router.post("/", registerOrganization);

export default router;