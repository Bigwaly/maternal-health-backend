import express from "express";

import {
  createFollowUp,
  getWorkerFollowUps,
  getMotherFollowUps,
  updateFollowUp
} from "./follow-up.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Follow-ups
 *   description: Maternal healthcare follow-up management
 */

/**
 * @swagger
 * /api/v1/follow-ups:
 *   post:
 *     summary: Create a follow-up
 *     description: Allows a verified healthcare worker to create a follow-up for a mother in their patient directory.
 *     tags: [Follow-ups]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - motherId
 *               - reason
 *               - dueAt
 *             properties:
 *               motherId:
 *                 type: string
 *               appointmentId:
 *                 type: string
 *                 description: Optional ID of a missed appointment
 *               reason:
 *                 type: string
 *                 maxLength: 1000
 *               dueAt:
 *                 type: string
 *                 format: date-time
 *               notes:
 *                 type: string
 *                 maxLength: 2000
 *           example:
 *             motherId: "65f123456789abcdef123456"
 *             appointmentId: "65f987654321abcdef654321"
 *             reason: "Follow up after missed antenatal appointment"
 *             dueAt: "2027-01-20T09:00:00.000Z"
 *             notes: "Contact mother to arrange another appointment"
 *     responses:
 *       201:
 *         description: Follow-up created successfully
 *       400:
 *         description: Invalid follow-up information
 *       403:
 *         description: Mother is not in the worker's patient directory
 *       404:
 *         description: Mother or related missed appointment not found
 *       500:
 *         description: Server error
 */
router.post(
  "/",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  createFollowUp
);

/**
 * @swagger
 * /api/v1/follow-ups/worker:
 *   get:
 *     summary: Get healthcare worker follow-ups
 *     description: Retrieves follow-ups assigned to the authenticated healthcare worker.
 *     tags: [Follow-ups]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Follow-ups retrieved successfully
 *       404:
 *         description: Healthcare worker profile not found
 *       500:
 *         description: Server error
 */
router.get(
  "/worker",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  getWorkerFollowUps
);

/**
 * @swagger
 * /api/v1/follow-ups/mother:
 *   get:
 *     summary: Get mother's follow-ups
 *     description: Retrieves follow-ups belonging to the authenticated mother.
 *     tags: [Follow-ups]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Mother's follow-ups retrieved successfully
 *       500:
 *         description: Server error
 */
router.get(
  "/mother",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getMotherFollowUps
);

/**
 * @swagger
 * /api/v1/follow-ups/{id}:
 *   patch:
 *     summary: Update a follow-up
 *     description: Allows the assigned healthcare worker to update follow-up status, notes, or due date.
 *     tags: [Follow-ups]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Follow-up ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, COMPLETED, CANCELLED]
 *               notes:
 *                 type: string
 *                 maxLength: 2000
 *               dueAt:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Follow-up updated successfully
 *       400:
 *         description: Invalid update information
 *       404:
 *         description: Follow-up not found
 *       500:
 *         description: Server error
 */
router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  updateFollowUp
);

export default router;