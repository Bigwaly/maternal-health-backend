
import express from "express";

import {
  createAppointment,
  createWorkerAppointment,
  getMyAppointments,
  getWorkerAppointments,
   updateAppointmentStatus,
  markAppointmentAsMissed,
  respondToWorkerAppointment,
  cancelAppointment
} from "./appointment.controller.js";

import { authenticateUser } from "../../middleware/auth.middleware.js";
import { authorizeRoles } from "../../middleware/role.middleware.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Appointments
 *   description: Appointment booking and management
 */

/**
 * @swagger
 * /api/v1/appointments:
 *   post:
 *     summary: Request an appointment
 *     description: Allows a mother to request an appointment with a verified and available healthcare worker at an active facility.
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - healthcareWorkerId
 *               - facilityId
 *               - scheduledAt
 *               - reason
 *             properties:
 *               healthcareWorkerId:
 *                 type: string
 *                 description: ID of the healthcare worker
 *               facilityId:
 *                 type: string
 *                 description: ID of the facility
 *               scheduledAt:
 *                 type: string
 *                 format: date-time
 *                 description: Requested appointment date and time
 *               durationMinutes:
 *                 type: integer
 *                 minimum: 15
 *                 maximum: 120
 *                 default: 30
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *                 description: Reason for requesting the appointment
 *           example:
 *             healthcareWorkerId: "65f123456789abcdef123456"
 *             facilityId: "65f987654321abcdef654321"
 *             scheduledAt: "2027-01-15T10:00:00.000Z"
 *             durationMinutes: 30
 *             reason: "Routine antenatal checkup"
 *     responses:
 *       201:
 *         description: Appointment requested successfully
 *       400:
 *         description: Invalid input, invalid date, or invalid duration
 *       404:
 *         description: Active facility or verified and available healthcare worker not found
 *       409:
 *         description: Appointment time conflicts with an existing booking
 *       500:
 *         description: Server error
 */
router.post(
  "/",
  authenticateUser,
  authorizeRoles("MOTHER"),
  createAppointment
);

/**
 * @swagger
 * /api/v1/appointments/my-appointments:
 *   get:
 *     summary: Get mother's appointments
 *     description: Retrieves appointments belonging to the authenticated mother.
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Mother's appointments retrieved successfully
 *       500:
 *         description: Server error
 */
router.get(
  "/my-appointments",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getMyAppointments
);

/**
 * @swagger
 * /api/v1/appointments/worker-appointments:
 *   get:
 *     summary: Get healthcare worker's appointments
 *     description: Retrieves appointments assigned to the authenticated healthcare worker.
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Healthcare worker's appointments retrieved successfully
 *       404:
 *         description: Healthcare worker profile not found
 *       500:
 *         description: Server error
 */
router.get(
  "/worker-appointments",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  getWorkerAppointments
);

/**
 * @swagger
 * /api/v1/appointments/worker-schedule:
 *   post:
 *     summary: Healthcare worker proposes an appointment
 *     description: Allows a healthcare worker to schedule an appointment for a mother already in their patient directory. The mother must confirm or reject the proposal.
 *     tags: [Appointments]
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
 *               - scheduledAt
 *               - reason
 *             properties:
 *               motherId:
 *                 type: string
 *               scheduledAt:
 *                 type: string
 *                 format: date-time
 *               durationMinutes:
 *                 type: integer
 *                 minimum: 15
 *                 maximum: 120
 *                 default: 30
 *               reason:
 *                 type: string
 *                 maxLength: 500
 *           example:
 *             motherId: "65f123456789abcdef123456"
 *             scheduledAt: "2027-01-15T10:00:00.000Z"
 *             durationMinutes: 30
 *             reason: "Routine antenatal checkup"
 *     responses:
 *       201:
 *         description: Appointment proposed successfully
 *       400:
 *         description: Invalid appointment details
 *       403:
 *         description: Mother is not in the worker's patient directory
 *       404:
 *         description: Mother, worker, or facility not found
 *       409:
 *         description: Worker unavailable or appointment time conflict
 *       500:
 *         description: Server error
 */
router.post(
  "/worker-schedule",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  createWorkerAppointment
);

/**
 * @swagger
 * /api/v1/appointments/{id}/respond:
 *   patch:
 *     summary: Mother responds to a worker-proposed appointment
 *     description: Allows the mother to confirm or reject an appointment proposed by her healthcare worker.
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [CONFIRMED, REJECTED]
 *               responseNote:
 *                 type: string
 *                 maxLength: 500
 *           example:
 *             status: "CONFIRMED"
 *             responseNote: "I confirm this appointment."
 *     responses:
 *       200:
 *         description: Appointment response recorded successfully
 *       400:
 *         description: Invalid status or appointment cannot be updated
 *       404:
 *         description: Worker-proposed appointment not found
 *       500:
 *         description: Server error
 */
router.patch(
  "/:id/respond",
  authenticateUser,
  authorizeRoles("MOTHER"),
  respondToWorkerAppointment
);

/**
 * @swagger
 * /api/v1/appointments/{id}/status:
 *   patch:
 *     summary: Update appointment status
 *     description: Allows a healthcare worker to confirm, reject, or complete an assigned appointment. An appointment cannot be completed before its scheduled end time.
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [CONFIRMED, REJECTED, COMPLETED]
 *               responseNote:
 *                 type: string
 *                 maxLength: 500
 *                 description: Optional note from the healthcare worker
 *           example:
 *             status: "CONFIRMED"
 *             responseNote: "Your appointment has been confirmed."
 *     responses:
 *       200:
 *         description: Appointment status updated successfully
 *       400:
 *         description: Invalid status, invalid appointment ID, or invalid status transition
 *       404:
 *         description: Healthcare worker profile or assigned appointment not found
 *       500:
 *         description: Server error
 */

/**
 * @swagger
 * /api/v1/appointments/{id}/missed:
 *   patch:
 *     summary: Mark an appointment as missed
 *     description: Allows the assigned healthcare worker to mark a confirmed appointment as missed, but only after its scheduled end time.
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               missedNote:
 *                 type: string
 *                 maxLength: 500
 *                 description: Optional explanation or note
 *     responses:
 *       200:
 *         description: Appointment marked as missed successfully
 *       400:
 *         description: Invalid ID, appointment status, or scheduled end time
 *       404:
 *         description: Assigned appointment or healthcare worker not found
 *       500:
 *         description: Server error
 */
router.patch(
  "/:id/missed",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  markAppointmentAsMissed
);

router.patch(
  "/:id/status",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  updateAppointmentStatus
);

/**
 * @swagger
 * /api/v1/appointments/{id}/cancel:
 *   patch:
 *     summary: Cancel an appointment
 *     description: Allows a mother to cancel her appointment if it is still requested or confirmed.
 *     tags: [Appointments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Appointment ID
 *     responses:
 *       200:
 *         description: Appointment cancelled successfully
 *       400:
 *         description: Appointment cannot be cancelled in its current status
 *       404:
 *         description: Appointment not found
 *       500:
 *         description: Server error
 */
router.patch(
  "/:id/cancel",
  authenticateUser,
  authorizeRoles("MOTHER"),
  cancelAppointment
);

export default router;
