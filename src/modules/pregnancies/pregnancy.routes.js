
import express from "express";

import {
  createPregnancy,
  getMyPregnancies,
  getPregnancyById,
  updatePregnancy
} from "./pregnancy.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

// Register a pregnancy — MOTHER only
router.post(
  "/",
  authenticateUser,
  authorizeRoles("MOTHER"),
  createPregnancy
);

// Retrieve all pregnancies belonging to the logged-in mother
router.get(
  "/",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getMyPregnancies
);

// Retrieve one pregnancy
router.get(
  "/:id",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getPregnancyById
);

// Update an ongoing pregnancy
router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("MOTHER"),
  updatePregnancy
);

export default router;
