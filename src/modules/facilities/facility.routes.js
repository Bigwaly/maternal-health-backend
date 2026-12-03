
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

/**
 * @swagger
 * tags:
 *   - name: Facilities
 *     description: Healthcare facility management
 */

/**
 * @swagger
 * /api/v1/facilities:
 *   post:
 *     summary: Register a healthcare facility
 *     tags: [Facilities]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - facilityType
 *               - address
 *               - phone
 *             properties:
 *               name:
 *                 type: string
 *                 example: City General Hospital
 *               facilityType:
 *                 type: string
 *                 enum: [HOSPITAL, CLINIC, PRIMARY_HEALTHCARE_CENTRE, MATERNITY_HOME, OTHER]
 *               address:
 *                 type: object
 *                 required: [city, lga, state]
 *                 properties:
 *                   street:
 *                     type: string
 *                     example: 12 Hospital Road
 *                   city:
 *                     type: string
 *                     example: Abuja
 *                   lga:
 *                     type: string
 *                     example: AMAC
 *                   state:
 *                     type: string
 *                     example: FCT
 *               phone:
 *                 type: string
 *                 example: "08012345678"
 *               email:
 *                 type: string
 *                 example: info@cityhospital.com
 *               services:
 *                 type: array
 *                 items:
 *                   type: string
 *                 example: [Antenatal Care, Delivery, Immunization]
 *     responses:
 *       201:
 *         description: Healthcare facility registered successfully
 *       400:
 *         description: Required facility information is missing
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Administrator access required
 *       500:
 *         description: Unable to register healthcare facility
 */
router.post(
  "/",
  authenticateUser,
  authorizeRoles("ADMIN"),
  createFacility
);

/**
 * @swagger
 * /api/v1/facilities:
 *   get:
 *     summary: Retrieve all healthcare facilities
 *     tags: [Facilities]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Facilities retrieved successfully
 *       401:
 *         description: Authentication required
 *       500:
 *         description: Unable to retrieve healthcare facilities
 */
router.get(
  "/",
  authenticateUser,
  getFacilities
);

/**
 * @swagger
 * /api/v1/facilities/{id}:
 *   get:
 *     summary: Retrieve a facility by ID
 *     tags: [Facilities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Facility MongoDB ID
 *     responses:
 *       200:
 *         description: Facility retrieved successfully
 *       400:
 *         description: Invalid facility ID
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Healthcare facility not found
 */
router.get(
  "/:id",
  authenticateUser,
  getFacilityById
);

/**
 * @swagger
 * /api/v1/facilities/{id}:
 *   patch:
 *     summary: Update facility information
 *     tags: [Facilities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Facility MongoDB ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               facilityType:
 *                 type: string
 *                 enum: [HOSPITAL, CLINIC, PRIMARY_HEALTHCARE_CENTRE, MATERNITY_HOME, OTHER]
 *               address:
 *                 type: object
 *                 properties:
 *                   street:
 *                     type: string
 *                   city:
 *                     type: string
 *                   lga:
 *                     type: string
 *                   state:
 *                     type: string
 *               phone:
 *                 type: string
 *               email:
 *                 type: string
 *               services:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Healthcare facility updated successfully
 *       400:
 *         description: No valid information supplied or invalid data
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Administrator access required
 *       404:
 *         description: Healthcare facility not found
 */
router.patch(
  "/:id",
  authenticateUser,
  authorizeRoles("ADMIN"),
  updateFacility
);

/**
 * @swagger
 * /api/v1/facilities/{id}/deactivate:
 *   patch:
 *     summary: Deactivate a healthcare facility
 *     tags: [Facilities]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Facility MongoDB ID
 *     responses:
 *       200:
 *         description: Healthcare facility deactivated successfully
 *       400:
 *         description: Invalid facility ID
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Administrator access required
 *       404:
 *         description: Healthcare facility not found
 */
router.patch(
  "/:id/deactivate",
  authenticateUser,
  authorizeRoles("ADMIN"),
  deactivateFacility
);

export default router;
