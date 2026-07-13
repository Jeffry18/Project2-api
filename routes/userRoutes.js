import express from "express";

import {
  createUser,
  getUsers,
  updateUser,
  deactivateUser,
  activateUser
} from "../controllers/userController.js";

import { protect } from "../middlewares/authMiddleware.js";

import { authorize } from "../middlewares/authorize.js";

const router = express.Router();

router.use(protect);

router.use(authorize("admin"));

router.post("/", createUser);

router.get("/", getUsers);

router.put("/:id", updateUser);

router.patch("/:id/deactivate", deactivateUser);

router.patch("/:id/activate", activateUser);

export default router;