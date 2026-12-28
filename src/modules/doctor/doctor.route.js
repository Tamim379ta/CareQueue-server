import { Router } from "express";
import { requireRole } from "../../middleware/auth.js";
import * as controller from "./doctor.controller.js";

const router = Router();

router.get("/", requireRole(), controller.list);
router.get("/:id/slots", requireRole(), controller.slots);
router.post("/", requireRole("RECEPTIONIST"), controller.create);
router.put("/:id/schedule", requireRole("RECEPTIONIST"), controller.saveSchedule);

export default router;