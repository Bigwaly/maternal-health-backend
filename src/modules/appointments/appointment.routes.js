
import express from "express";

import {
  createAppointment,
  getMyAppointments,
  getWorkerAppointments,
  updateAppointmentStatus,
  cancelAppointment
} from "./appointment.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

// Mother requests an appointment
router.post(
  "/",
  authenticateUser,
  authorizeRoles("MOTHER"),
  createAppointment
);

// Mother views her appointments
router.get(
  "/my-appointments",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getMyAppointments
);

// Healthcare worker views assigned appointments
router.get(
  "/worker-appointments",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  getWorkerAppointments
);

// Healthcare worker updates appointment status
router.patch(
  "/:id/status",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  updateAppointmentStatus
);

// Mother cancels an appointment
router.patch(
  "/:id/cancel",
  authenticateUser,
  authorizeRoles("MOTHER"),
  cancelAppointment
);

export default router;
