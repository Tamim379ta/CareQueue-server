import { Router } from "express";
import { requireRole } from "../../middleware/auth.js";
import * as controller from "./queue.controller.js";

const router = Router();

router.get("/:doctorId", requireRole(), controller.view);
router.patch("/appointments/:id", requireRole("RECEPTIONIST", "DOCTOR"), controller.update);

export default router;