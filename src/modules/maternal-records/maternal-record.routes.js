
import express from "express";

import {
  createMaternalRecord,
  getMyMaternalRecords,
  getWorkerMaternalRecords,
  getPregnancyMaternalRecords
} from "./maternal-record.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Maternal Records
 *   description: Maternal clinical records and pregnancy visit information
 */

/**
 * @swagger
 * /api/v1/maternal-records:
 *   post:
 *     summary: Create a maternal health record
 *     description: Creates a clinical record for a mother after an eligible appointment has ended. Only a verified healthcare worker assigned to the appointment can create the record.
 *     tags: [Maternal Records]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - appointmentId
 *             properties:
 *               appointmentId:
 *                 type: string
 *                 description: MongoDB ID of the eligible appointment
 *               gestationalAgeWeeks:
 *                 type: number
 *                 minimum: 0
 *                 maximum: 45
 *               observations:
 *                 type: object
 *                 properties:
 *                   bloodPressure:
 *                     type: object
 *                     properties:
 *                       systolic:
 *                         type: number
 *                         minimum: 0
 *                       diastolic:
 *                         type: number
 *                         minimum: 0
 *                   weightKg:
 *                     type: number
 *                     minimum: 0
 *                   temperatureCelsius:
 *                     type: number
 *                     minimum: 0
 *                   fetalHeartRate:
 *                     type: number
 *                     minimum: 0
 *               clinicalNotes:
 *                 type: string
 *                 maxLength: 3000
 *               diagnosis:
 *                 type: string
 *                 maxLength: 1000
 *               treatmentPlan:
 *                 type: string
 *                 maxLength: 2000
 *               medicationNotes:
 *                 type: string
 *                 maxLength: 2000
 *               nextVisitDate:
 *                 type: string
 *                 format: date-time
 *                 description: Must be a future date
 *           example:
 *             appointmentId: "65f123456789abcdef123456"
 *             gestationalAgeWeeks: 28
 *             observations:
 *               bloodPressure:
 *                 systolic: 120
 *                 diastolic: 80
 *               weightKg: 68.5
 *               temperatureCelsius: 36.8
 *               fetalHeartRate: 145
 *             clinicalNotes: "Routine antenatal visit"
 *             diagnosis: "No complications reported"
 *             treatmentPlan: "Continue routine antenatal care"
 *             medicationNotes: "Continue prescribed supplements"
 *             nextVisitDate: "2027-01-15T09:00:00.000Z"
 *     responses:
 *       201:
 *         description: Maternal health record created successfully
 *       400:
 *         description: Invalid appointment ID, clinical information, or next visit date
 *       403:
 *         description: Healthcare worker is not verified or is not authorized for the appointment
 *       404:
 *         description: No ongoing pregnancy found for the mother
 *       409:
 *         description: A maternal record already exists for this appointment
 *       500:
 *         description: Server error
 */
router.post(
  "/",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  createMaternalRecord
);

/**
 * @swagger
 * /api/v1/maternal-records/my-records:
 *   get:
 *     summary: Get my maternal health records
 *     description: Retrieves maternal health records belonging to the authenticated mother, including pregnancy, healthcare worker, and facility information.
 *     tags: [Maternal Records]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Maternal health records retrieved successfully
 *       500:
 *         description: Unable to retrieve maternal health records
 */
router.get(
  "/my-records",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getMyMaternalRecords
);

/**
 * @swagger
 * /api/v1/maternal-records/worker-records:
 *   get:
 *     summary: Get maternal records created by me
 *     description: Retrieves maternal health records created by the authenticated healthcare worker.
 *     tags: [Maternal Records]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Healthcare worker records retrieved successfully
 *       404:
 *         description: Healthcare worker profile not found
 *       500:
 *         description: Unable to retrieve healthcare worker records
 */
router.get(
  "/worker-records",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  getWorkerMaternalRecords
);

/**
 * @swagger
 * /api/v1/maternal-records/pregnancy/{pregnancyId}:
 *   get:
 *     summary: Get maternal records for a pregnancy
 *     description: Retrieves all maternal health records associated with a pregnancy belonging to the authenticated mother.
 *     tags: [Maternal Records]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: pregnancyId
 *         required: true
 *         schema:
 *           type: string
 *         description: MongoDB ID of the pregnancy
 *     responses:
 *       200:
 *         description: Pregnancy records retrieved successfully
 *       400:
 *         description: Invalid pregnancy ID
 *       404:
 *         description: Pregnancy not found or does not belong to the authenticated mother
 *       500:
 *         description: Unable to retrieve pregnancy records
 */
router.get(
  "/pregnancy/:pregnancyId",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getPregnancyMaternalRecords
);

export default router;
