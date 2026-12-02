
import express from "express";

import {
  createHealthcareWorker,
  getHealthcareWorkers,
  getHealthcareWorkerById,
  updateHealthcareWorker,
  updateWorkerAvailability,
  verifyHealthcareWorker
} from "./healthcare-worker.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

// Register healthcare worker — ADMIN only
router.post(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  createHealthcareWorker
);

// Retrieve all healthcare workers — authenticated users
router.get(
  "/",
  authenticateUser,
  getHealthcareWorkers
);

// Retrieve one healthcare worker — authenticated users
router.get(
  "/:id",
  authenticateUser,
  getHealthcareWorkerById
);

// Update professional information — ADMIN only
router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("ADMIN"),
  updateHealthcareWorker
);

// Update availability — ADMIN only for now
router.patch(
  "/:id/availability",
  authenticateUser,
  authorizeRoles("ADMIN"),
  updateWorkerAvailability
);

// Verify professional credentials — ADMIN only
router.patch(
  "/:id/verify",
  authenticateUser,
  authorizeRoles("ADMIN"),
  verifyHealthcareWorker
);

export default router;
