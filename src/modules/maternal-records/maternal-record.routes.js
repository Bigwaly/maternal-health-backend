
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

// Healthcare worker creates a maternal health record
router.post(
  "/",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  createMaternalRecord
);

// Mother retrieves her own maternal health records
router.get(
  "/my-records",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getMyMaternalRecords
);

// Healthcare worker retrieves records they created
router.get(
  "/worker-records",
  authenticateUser,
  authorizeRoles("HEALTH_WORKER"),
  getWorkerMaternalRecords
);

// Mother retrieves records for a specific pregnancy
router.get(
  "/pregnancy/:pregnancyId",
  authenticateUser,
  authorizeRoles("MOTHER"),
  getPregnancyMaternalRecords
);

export default router;
