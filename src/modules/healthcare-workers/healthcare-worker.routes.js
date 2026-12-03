import express from "express";

import {
  createHealthcareWorker,
  getHealthcareWorkers,
  getHealthcareWorkerById,
  updateHealthcareWorker,
  updateWorkerAvailability,
  updateMyAvailability,
  verifyHealthcareWorker,
  getMyMothers
} from "./healthcare-worker.controller.js";
import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Healthcare Workers
 *     description: Healthcare worker registration and management
 */

/**
 * @swagger
 * /api/v1/healthcare-workers:
 *   post:
 *     summary: Register a healthcare worker
 *     description: Requires an authenticated ADMIN user.
 *     tags: [Healthcare Workers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - fullName
 *               - email
 *               - phone
 *               - password
 *               - facilityId
 *               - professionalRole
 *             properties:
 *               fullName:
 *                 type: string
 *                 example: Mary Johnson
 *               email:
 *                 type: string
 *                 example: mary@example.com
 *               phone:
 *                 type: string
 *                 example: "08012345678"
 *               password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *               facilityId:
 *                 type: string
 *                 example: 65f123456789abcdef123456
 *               professionalRole:
 *                 type: string
 *                 enum: [DOCTOR, MIDWIFE, NURSE, COMMUNITY_HEALTH_EXTENSION_WORKER, OTHER]
 *               registrationNumber:
 *                 type: string
 *                 example: MDCN-12345
 *               qualifications:
 *                 type: array
 *                 items:
 *                   type: string
 *               specialisations:
 *                 type: array
 *                 items:
 *                   type: string
 *               yearsOfExperience:
 *                 type: number
 *                 minimum: 0
 *                 default: 0
 *     responses:
 *       201:
 *         description: Healthcare worker registered successfully
 *       400:
 *         description: Required information missing, password too short, or invalid facility ID
 *       404:
 *         description: Active healthcare facility not found
 *       409:
 *         description: Email or professional registration number already exists
 *       500:
 *         description: Unable to register healthcare worker
 */
router.post(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  createHealthcareWorker
);

/**
 * @swagger
 * /api/v1/healthcare-workers:
 *   get:
 *     summary: Retrieve all healthcare workers
 *     tags: [Healthcare Workers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Healthcare workers retrieved successfully
 *       500:
 *         description: Unable to retrieve healthcare workers
 */
router.get(
  "/",
  authenticateUser,
  getHealthcareWorkers
);

/**
 * @swagger
 * /api/v1/healthcare-workers/{id}:
 *   get:
 *     summary: Retrieve a healthcare worker by ID
 *     tags: [Healthcare Workers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Healthcare worker ID
 *     responses:
 *       200:
 *         description: Healthcare worker retrieved successfully
 *       400:
 *         description: Invalid healthcare worker ID
 *       404:
 *         description: Healthcare worker not found
 *       500:
 *         description: Unable to retrieve healthcare worker
 *
 *
 */

/**
 * @swagger
 * /api/v1/healthcare-workers/my-mothers:
 *   get:
 *     summary: Retrieve mothers associated with the logged-in healthcare worker
 *     description: Returns mothers who have had any appointment with the authenticated healthcare worker.
 *     tags: [Healthcare Workers]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Mothers retrieved successfully
 *       404:
 *         description: Healthcare worker profile not found
 *       500:
 *         description: Unable to retrieve mothers
 */
router.get(
  "/my-mothers",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  getMyMothers
);

router.get(
  "/:id",
  authenticateUser,
  getHealthcareWorkerById
);

/**
 * @swagger
 * /api/v1/healthcare-workers/{id}:
 *   patch:
 *     summary: Update healthcare worker professional information
 *     description: Requires an authenticated ADMIN user.
 *     tags: [Healthcare Workers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Healthcare worker ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               professionalRole:
 *                 type: string
 *                 enum: [DOCTOR, MIDWIFE, NURSE, COMMUNITY_HEALTH_EXTENSION_WORKER, OTHER]
 *               registrationNumber:
 *                 type: string
 *               qualifications:
 *                 type: array
 *                 items:
 *                   type: string
 *               specialisations:
 *                 type: array
 *                 items:
 *                   type: string
 *               yearsOfExperience:
 *                 type: number
 *                 minimum: 0
 *     responses:
 *       200:
 *         description: Healthcare worker updated successfully
 *       400:
 *         description: Invalid ID, no valid information provided, or update failed
 *       404:
 *         description: Healthcare worker not found
 */
router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("ADMIN"),
  updateHealthcareWorker
);

/**
 * @swagger
 * /api/v1/healthcare-workers/{id}/availability:
 *   patch:
 *     summary: Update healthcare worker availability
 *     description: Requires an authenticated ADMIN user. Availability cannot be changed to UNAVAILABLE or ON_LEAVE while future appointments are pending or confirmed.
 *     tags: [Healthcare Workers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Healthcare worker ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - availabilityStatus
 *             properties:
 *               availabilityStatus:
 *                 type: string
 *                 enum: [AVAILABLE, UNAVAILABLE, ON_LEAVE]
 *                 example: UNAVAILABLE
 *     responses:
 *       200:
 *         description: Availability status updated successfully
 *       400:
 *         description: Invalid healthcare worker ID or availability status
 *       404:
 *         description: Healthcare worker not found
 *       409:
 *         description: Future appointments are pending or confirmed
 *       500:
 *         description: Unable to update availability
 */

/**
 * @swagger
 * /api/v1/healthcare-workers/me/availability:
 *   patch:
 *     summary: Update your own availability
 *     description: Allows an authenticated healthcare worker to update their own availability status.
 *     tags: [Healthcare Workers]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - availabilityStatus
 *             properties:
 *               availabilityStatus:
 *                 type: string
 *                 enum: [AVAILABLE, UNAVAILABLE, ON_LEAVE]
 *                 example: UNAVAILABLE
 *     responses:
 *       200:
 *         description: Availability updated successfully
 *       400:
 *         description: Invalid availability status
 *       403:
 *         description: Access denied
 *       404:
 *         description: Healthcare worker profile not found
 *       409:
 *         description: Future appointments are pending or confirmed
 */
router.patch(
  "/me/availability",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  updateMyAvailability
);


router.patch(
  "/:id/availability",
  authenticateUser,
  authorizeRoles("ADMIN"),
  updateWorkerAvailability
);

/**
 * @swagger
 * /api/v1/healthcare-workers/{id}/verify:
 *   patch:
 *     summary: Verify healthcare worker credentials
 *     description: Requires an authenticated ADMIN user. Marks the healthcare worker as verified.
 *     tags: [Healthcare Workers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Healthcare worker ID
 *     responses:
 *       200:
 *         description: Healthcare worker verified successfully
 *       404:
 *         description: Healthcare worker not found
 *       400:
 *         description: Unable to verify healthcare worker
 */
router.patch(
  "/:id/verify",
  authenticateUser,
  authorizeRoles("ADMIN"),
  verifyHealthcareWorker
);

export default router;