import mongoose from "mongoose";
import HealthcareWorker from "./healthcare-worker.model.js";
import User from "../auth/user.model.js";
import Facility from "../facilities/facility.model.js";

// 1. Get all healthcare workers (Admin only)
export const getHealthcareWorkers = async (req, res) => {
  try {
    const workers = await HealthcareWorker.find()
      .populate("user", "fullName email phone")
      .populate("facility", "name address");

    return res.status(200).json({
      success: true,
      count: workers.length,
      workers
    });
  } catch (error) {
    console.error("Get healthcare workers error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve healthcare workers"
    });
  }
};

// 2. Get a single healthcare worker by ID
export const getHealthcareWorkerById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid worker ID" });
    }

    const worker = await HealthcareWorker.findById(req.params.id)
      .populate("user", "fullName email phone")
      .populate("facility", "name address");

    if (!worker) {
      return res.status(404).json({ success: false, message: "Healthcare worker not found" });
    }

    return res.status(200).json({ success: true, worker });
  } catch (error) {
    console.error("Get healthcare worker error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve healthcare worker"
    });
  }
};

// 3. Create a healthcare worker profile (Admin only)
export const createHealthcareWorker = async (req, res) => {
  try {
    const { userId, facilityId, professionalRole, specialty } = req.body;

    // Accept either professionalRole or specialty
    const role = professionalRole || specialty;

    if (!userId || !facilityId || !role) {
      return res.status(400).json({ 
        success: false, 
        message: "User ID, Facility ID, and Professional Role are required" 
      });
    }

    if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(facilityId)) {
      return res.status(400).json({ success: false, message: "Invalid User ID or Facility ID" });
    }

    // Check if user exists and is a HEALTH_WORKER
    const user = await User.findOne({ _id: userId, role: "HEALTH_WORKER" });
    if (!user) {
      return res.status(404).json({ success: false, message: "Valid Healthcare Worker user not found" });
    }

    // Check if facility exists
    const facility = await Facility.findById(facilityId);
    if (!facility) {
      return res.status(404).json({ success: false, message: "Facility not found" });
    }

    // Check if worker profile already exists for this user
    const existingWorker = await HealthcareWorker.findOne({ user: userId });
    if (existingWorker) {
      return res.status(400).json({ success: false, message: "Healthcare worker profile already exists for this user" });
    }

    const worker = await HealthcareWorker.create({
      user: userId,
      facility: facilityId,
      professionalRole: role,
      isVerified: true,
      availabilityStatus: "AVAILABLE"
    });

    return res.status(201).json({
      success: true,
      message: "Healthcare worker profile created successfully",
      worker
    });
  } catch (error) {
    console.error("Create healthcare worker error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create healthcare worker profile"
    });
  }
};

// 4. Update worker professional information (Admin only)
export const updateHealthcareWorker = async (req, res) => {
  try {
    const worker = await HealthcareWorker.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!worker) {
      return res.status(404).json({ success: false, message: "Healthcare worker not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Healthcare worker updated successfully",
      worker
    });
  } catch (error) {
    console.error("Update healthcare worker error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update healthcare worker"
    });
  }
};

// 5. Admin updates another worker's availability
export const updateWorkerAvailability = async (req, res) => {
  try {
    const { availabilityStatus } = req.body;
    const worker = await HealthcareWorker.findById(req.params.id);

    if (!worker) {
      return res.status(404).json({ success: false, message: "Healthcare worker not found" });
    }

    worker.availabilityStatus = availabilityStatus;
    await worker.save();

    return res.status(200).json({
      success: true,
      message: "Availability updated successfully",
      worker
    });
  } catch (error) {
    console.error("Update worker availability error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update availability"
    });
  }
};

// 6. Worker updates their OWN availability
export const updateMyAvailability = async (req, res) => {
  try {
    const { availabilityStatus } = req.body;
    const worker = await HealthcareWorker.findOne({ user: req.user.userId });

    if (!worker) {
      return res.status(404).json({ success: false, message: "Healthcare worker profile not found" });
    }

    worker.availabilityStatus = availabilityStatus;
    await worker.save();

    return res.status(200).json({
      success: true,
      message: "Your availability updated successfully",
      worker
    });
  } catch (error) {
    console.error("Update my availability error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update availability"
    });
  }
};

// 7. Verify worker (Admin only)
export const verifyHealthcareWorker = async (req, res) => {
  try {
    const worker = await HealthcareWorker.findById(req.params.id);

    if (!worker) {
      return res.status(404).json({ success: false, message: "Healthcare worker not found" });
    }

    worker.isVerified = true;
    await worker.save();

    return res.status(200).json({
      success: true,
      message: "Healthcare worker verified successfully",
      worker
    });
  } catch (error) {
    console.error("Verify healthcare worker error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to verify healthcare worker"
    });
  }
};

// 8. Get all mothers for the dropdown
export const getMyMothers = async (req, res) => {
  try {
    const mothers = await User.find({ role: "MOTHER" })
      .select("fullName email phone")
      .sort({ fullName: 1 });

    return res.status(200).json({
      success: true,
      count: mothers.length,
      mothers: mothers
    });

  } catch (error) {
    console.error("Get mothers error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve mothers"
    });
  }
};