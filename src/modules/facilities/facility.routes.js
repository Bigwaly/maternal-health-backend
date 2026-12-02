
import express from "express";

import {
  createFacility,
  getFacilities,
  getFacilityById,
  updateFacility,
  deactivateFacility
} from "./facility.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

// Register a facility — ADMIN only
router.post(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  createFacility
);

// Retrieve all facilities — authenticated users
router.get(
  "/",
  authenticateUser,
  getFacilities
);

// Retrieve one facility — authenticated users
router.get(
  "/:id",
  authenticateUser,
  getFacilityById
);

// Update facility — ADMIN only
router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("ADMIN"),
  updateFacility
);

// Deactivate facility — ADMIN only
router.patch(
  "/:id/deactivate",
  authenticateUser,
  authorizeRoles("ADMIN"),
  deactivateFacility
);

export default router;
