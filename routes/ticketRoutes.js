import express from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { createTicket, getTickets, getTicketById, updateTicket, deleteTicket} from "../controllers/ticketController.js";
import { validate } from "../middlewares/validate.js";
import { createTicketSchema, updateTicketSchema } from "../validators/ticketValidation.js";

const router = express.Router();

router.post("/", protect, validate(createTicketSchema), createTicket);
router.get("/", protect, getTickets);
router.get("/:id", protect, getTicketById);
router.put("/:id", protect, validate(updateTicketSchema), updateTicket);
router.delete("/:id", protect, deleteTicket);


export default router;