
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import User from "../auth/user.model.js";
import Facility from "../facilities/facility.model.js";
import HealthcareWorker from "./healthcare-worker.model.js";
import Appointment from "../appointments/appointment.model.js";

// 1. Register a healthcare worker
export const createHealthcareWorker = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      fullName,
      email,
      phone,
      password,
      facilityId,
      professionalRole,
      registrationNumber,
      qualifications,
      specialisations,
      yearsOfExperience
    } = req.body;

    if (
      !fullName ||
      !email ||
      !phone ||
      !password ||
      !facilityId ||
      !professionalRole
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required healthcare worker information"
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long"
      });
    }

    if (!mongoose.isValidObjectId(facilityId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid facility ID"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 12);

    let createdWorkerId;

    await session.withTransaction(async () => {
      const existingUser = await User.findOne({
        email: normalizedEmail
      }).session(session);

      if (existingUser) {
        const error = new Error("EMAIL_EXISTS");
        error.code = "EMAIL_EXISTS";
        throw error;
      }

      const facility = await Facility.findOne({
        _id: facilityId,
        isActive: true
      }).session(session);

      if (!facility) {
        const error = new Error("FACILITY_NOT_FOUND");
        error.code = "FACILITY_NOT_FOUND";
        throw error;
      }

      const [user] = await User.create(
        [{
          fullName,
          email: normalizedEmail,
          phone,
          passwordHash,
          role: "HEALTH_WORKER"
        }],
        { session }
      );

      const [worker] = await HealthcareWorker.create(
        [{
          user: user._id,
          facility: facility._id,
          professionalRole,
          registrationNumber: registrationNumber?.trim() || undefined,
          qualifications,
          specialisations,
          yearsOfExperience
        }],
        { session }
      );

      createdWorkerId = worker._id;
    });

    const worker = await HealthcareWorker.findById(createdWorkerId)
      .populate("user", "fullName email phone role")
      .populate("facility", "name facilityType address");

    return res.status(201).json({
      success: true,
      message: "Healthcare worker registered successfully",
      healthcareWorker: worker
    });

  } catch (error) {
    console.error("Create healthcare worker error:", error);

    if (error.code === "EMAIL_EXISTS" || error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email or professional registration number already exists"
      });
    }

    if (error.code === "FACILITY_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Active healthcare facility not found"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to register healthcare worker"
    });

  } finally {
    await session.endSession();
  }
};


// 2. Retrieve all healthcare workers
export const getHealthcareWorkers = async (req, res) => {
  try {
    const workers = await HealthcareWorker.find()
      .populate("user", "fullName email phone role")
      .populate("facility", "name facilityType address")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: workers.length,
      healthcareWorkers: workers
    });

  } catch (error) {
    console.error("Get healthcare workers error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve healthcare workers"
    });
  }
};


// 3. Retrieve one healthcare worker
export const getHealthcareWorkerById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid healthcare worker ID"
      });
    }

    const worker = await HealthcareWorker.findById(req.params.id)
      .populate("user", "fullName email phone role")
      .populate("facility", "name facilityType address");

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Healthcare worker not found"
      });
    }

    return res.status(200).json({
      success: true,
      healthcareWorker: worker
    });

  } catch (error) {
    console.error("Get healthcare worker error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve healthcare worker"
    });
  }
};


// 4. Update professional information
export const updateHealthcareWorker = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid healthcare worker ID"
      });
    }

    const {
      professionalRole,
      registrationNumber,
      qualifications,
      specialisations,
      yearsOfExperience
    } = req.body;

    const updates = {};

    if (professionalRole !== undefined) {
      updates.professionalRole = professionalRole;
    }

    if (registrationNumber !== undefined) {
      updates.registrationNumber = registrationNumber.trim() || undefined;
    }

    if (qualifications !== undefined) {
      updates.qualifications = qualifications;
    }

    if (specialisations !== undefined) {
      updates.specialisations = specialisations;
    }

    if (yearsOfExperience !== undefined) {
      updates.yearsOfExperience = yearsOfExperience;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid professional information provided"
      });
    }

    const worker = await HealthcareWorker.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    )
      .populate("user", "fullName email phone role")
      .populate("facility", "name facilityType address");

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Healthcare worker not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Healthcare worker updated successfully",
      healthcareWorker: worker
    });

  } catch (error) {
    console.error("Update healthcare worker error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to update healthcare worker"
    });
  }
};


// 5. Update availability status
export const updateWorkerAvailability = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const allowedStatuses = [
      "AVAILABLE",
      "UNAVAILABLE",
      "ON_LEAVE"
    ];

    const { availabilityStatus } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid healthcare worker ID"
      });
    }

    if (!allowedStatuses.includes(availabilityStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid availability status"
      });
    }

    let worker;

    await session.withTransaction(async () => {
      worker = await HealthcareWorker.findOneAndUpdate(
        { _id: req.params.id },
        {
          $set: { availabilityStatus },
          $inc: { bookingVersion: 1 }
        },
        {
          new: true,
          runValidators: true,
          session
        }
      );

      if (!worker) {
        const error = new Error("Healthcare worker not found");
        error.statusCode = 404;
        throw error;
      }

      if (availabilityStatus !== "AVAILABLE") {
        const existingAppointment = await Appointment.findOne({
          healthcareWorker: req.params.id,
          status: {
            $in: ["REQUESTED", "CONFIRMED"]
          },
          scheduledAt: {
            $gte: new Date()
          }
        }).session(session);

        if (existingAppointment) {
          const error = new Error(
            "Cannot change availability while future appointments are pending or confirmed"
          );
          error.statusCode = 409;
          throw error;
        }
      }
    });

    return res.status(200).json({
      success: true,
      message: "Availability status updated successfully",
      healthcareWorker: worker
    });

  } catch (error) {
    console.error("Update availability error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to update availability"
    });

  } finally {
    await session.endSession();
  }
};


// Healthcare worker updates their own availability
export const updateMyAvailability = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const allowedStatuses = [
      "AVAILABLE",
      "UNAVAILABLE",
      "ON_LEAVE"
    ];

    const { availabilityStatus } = req.body;

    if (!allowedStatuses.includes(availabilityStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid availability status"
      });
    }

    let worker;

    await session.withTransaction(async () => {
      worker = await HealthcareWorker.findOneAndUpdate(
        { user: req.user.userId },
        {
          $set: { availabilityStatus },
          $inc: { bookingVersion: 1 }
        },
        {
          new: true,
          runValidators: true,
          session
        }
      );

      if (!worker) {
        const error = new Error("Healthcare worker profile not found");
        error.statusCode = 404;
        throw error;
      }

      if (availabilityStatus !== "AVAILABLE") {
        const existingAppointment = await Appointment.findOne({
          healthcareWorker: worker._id,
          status: {
            $in: ["REQUESTED", "CONFIRMED"]
          },
          scheduledAt: {
            $gte: new Date()
          }
        }).session(session);

        if (existingAppointment) {
          const error = new Error(
            "Cannot change availability while future appointments are pending or confirmed"
          );
          error.statusCode = 409;
          throw error;
        }
      }
    });

    return res.status(200).json({
      success: true,
      message: "Your availability status has been updated successfully",
      healthcareWorker: worker
    });

  } catch (error) {
    console.error("Update my availability error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Unable to update your availability"
    });

  } finally {
    await session.endSession();
  }
};

// 6. Verify professional credentials
export const verifyHealthcareWorker = async (req, res) => {
  try {
    const worker = await HealthcareWorker.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    );

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Healthcare worker not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Healthcare worker verified successfully",
      healthcareWorker: worker
    });

  } catch (error) {
    console.error("Verify healthcare worker error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to verify healthcare worker"
    });
  }
};

// Get mothers associated with the logged-in healthcare worker
export const getMyMothers = async (req, res) => {
  try {
    // Find the healthcare worker profile linked to the logged-in user
    const worker = await HealthcareWorker.findOne({
      user: req.user.userId
    });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Healthcare worker profile not found"
      });
    }

    // Find all mothers who have had appointments with this worker
    const motherIds = await Appointment.distinct("mother", {
      healthcareWorker: worker._id
    });

    // Retrieve the mothers' basic profile information
    const mothers = await User.find({
      _id: { $in: motherIds },
      role: "MOTHER",
      isActive: true
    })
      .select("fullName email phone createdAt")
      .sort({ fullName: 1 });

    return res.status(200).json({
      success: true,
      count: mothers.length,
      mothers
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve mothers",
      error: error.message
    });
  }
};