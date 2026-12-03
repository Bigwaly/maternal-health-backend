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

/**
 * @swagger
 * tags:
 *   - name: Pregnancies
 *     description: Pregnancy registration and management
 */

/**
 * @swagger
 * /api/v1/pregnancies:
 *   post:
 *     summary: Register a pregnancy
 *     description: Registers a pregnancy for the authenticated mother. The estimated due date is calculated automatically using 280 days from the last menstrual period.
 *     tags: [Pregnancies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - lastMenstrualPeriod
 *             properties:
 *               lastMenstrualPeriod:
 *                 type: string
 *                 format: date
 *                 example: "2026-09-01"
 *     responses:
 *       201:
 *         description: Pregnancy registered successfully
 *       400:
 *         description: Missing or invalid last menstrual period date
 *       403:
 *         description: Only active mother accounts can register pregnancies
 *       500:
 *         description: Unable to register pregnancy
 */
router.post(
  "/",
  authenticateUser,
  authorizeRoles("MOTHER"),
  createPregnancy
);

/**
 * @swagger
 * /api/v1/pregnancies:
 *   get:
 *     summary: Retrieve all pregnancies belonging to the logged-in mother
 *     tags: [Pregnancies]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Pregnancy records retrieved successfully, including gestational age in weeks and days
 *       500:
 *         description: Unable to retrieve pregnancy records
 */
router.get(
  "/",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getMyPregnancies
);

/**
 * @swagger
 * /api/v1/pregnancies/{id}:
 *   get:
 *     summary: Retrieve one pregnancy by ID
 *     description: Retrieves a pregnancy belonging to the authenticated mother.
 *     tags: [Pregnancies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Pregnancy record ID
 *     responses:
 *       200:
 *         description: Pregnancy record retrieved successfully
 *       400:
 *         description: Invalid pregnancy ID
 *       404:
 *         description: Pregnancy record not found
 *       500:
 *         description: Unable to retrieve pregnancy record
 */
router.get(
  "/:id",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getPregnancyById
);

/**
 * @swagger
 * /api/v1/pregnancies/{id}:
 *   patch:
 *     summary: Update an ongoing pregnancy
 *     description: Updates the last menstrual period of an ongoing pregnancy. The estimated due date is recalculated automatically.
 *     tags: [Pregnancies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Pregnancy record ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - lastMenstrualPeriod
 *             properties:
 *               lastMenstrualPeriod:
 *                 type: string
 *                 format: date
 *                 example: "2026-09-05"
 *     responses:
 *       200:
 *         description: Pregnancy record updated successfully
 *       400:
 *         description: Invalid pregnancy ID or last menstrual period date
 *       404:
 *         description: Active pregnancy record not found
 *       500:
 *         description: Unable to update pregnancy record
 */
router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("MOTHER"),
  updatePregnancy
);

export default router;