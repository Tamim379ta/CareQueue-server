import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./modules/auth/auth.js";
import config from "./config/env.js";
import { requireRole } from "./middleware/auth.js";
import doctorRoutes from "./modules/doctor/doctor.route.js";
import { errorHandler } from "./middleware/error.js";
import appointmentRoutes from "./modules/appointment/appointment.route.js";
import queueRoutes from "./modules/queue/queue.route.js";


const app = express();

app.use(cors({ origin: config.clientUrl, credentials: true }));
app.all("/api/auth/*splat", toNodeHandler(auth));
app.use(express.json());
app.get("/api/me", requireRole(), (req, res) => res.json(req.user));
app.use("/api/doctors", doctorRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/queue", queueRoutes);


app.use(errorHandler);

app.get("/api/me", requireRole("RECEPTIONIST"), (req, res) => res.json(req.user));
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "welcome to the CareQueue API",
        author: "Tamim Tahsan"

    })
})

export default app;