
import express from "express";
import cors from "cors";
import helmet from "helmet";

import authRoutes from "./modules/auth/auth.routes.js";

import facilityRoutes from "./modules/facilities/facility.routes.js";

import healthcareWorkerRoutes from "./modules/healthcare-workers/healthcare-worker.routes.js";

import pregnancyRoutes from "./modules/pregnancies/pregnancy.routes.js";

import appointmentRoutes from "./modules/appointments/appointment.routes.js";

import maternalRecordRoutes from "./modules/maternal-records/maternal-record.routes.js";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Maternal Health API is running"
  });
});

// Authentication routes
app.use("/api/v1/auth", authRoutes);

// Facility routes
app.use("/api/v1/facilities", facilityRoutes);

// Healthcare worker routes
app.use("/api/v1/healthcare-workers", healthcareWorkerRoutes);

// Pregnancy routes
app.use("/api/v1/pregnancies", pregnancyRoutes);

// Appointment routes
app.use("/api/v1/appointments", appointmentRoutes);

// Maternal record routes
app.use("/api/v1/maternal-records", maternalRecordRoutes);

export default app;
