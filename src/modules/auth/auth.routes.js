
import express from "express";

import {
  registerUser,
  loginUser,
  getCurrentUser
} from "./auth.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";

import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

router.post("/register", registerUser);

router.post("/login", loginUser);

// Protected route
router.get("/me", authenticateUser, getCurrentUser);

router.get(
  "/admin-test",
  authenticateUser,
  authorizeRoles("ADMIN"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome, Administrator"
    });
  }
);

export default router;
