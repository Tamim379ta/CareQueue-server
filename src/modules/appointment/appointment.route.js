import { Router } from "express";
import { requireRole } from "../../middleware/auth.js";
import * as controller from "./appointment.controller.js";

const router = Router();

router.use(requireRole("PATIENT"));
router.post("/", controller.book);
router.get("/mine", controller.mine);
router.patch("/:id/cancel", controller.cancel);

export default router;