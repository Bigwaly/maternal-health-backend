import mongoose from "mongoose";

import FollowUp from "./follow-up.model.js";
import HealthcareWorker from "../healthcare-workers/healthcare-worker.model.js";
import Appointment from "../appointments/appointment.model.js";
import User from "../auth/user.model.js";

// 1. Healthcare worker creates a follow-up
export const createFollowUp = async (req, res) => {
  try {
    const { motherId, appointmentId, reason, dueAt, notes } = req.body;

    // Validate required fields
    if (!motherId || !reason || !dueAt) {
      return res.status(400).json({
        success: false,
        message: "Mother ID, reason, and due date are required"
      });
    }

    if (!mongoose.isValidObjectId(motherId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mother ID"
      });
    }

    if (typeof reason !== "string" || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "A valid follow-up reason is required"
      });
    }

    if (notes !== undefined && typeof notes !== "string") {
      return res.status(400).json({
        success: false,
        message: "Notes must be a text value"
      });
    }

    const parsedDueAt = new Date(dueAt);

    if (
      Number.isNaN(parsedDueAt.getTime()) ||
      parsedDueAt <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Follow-up date must be a valid future date"
      });
    }

    // Identify the healthcare worker
    const worker = await HealthcareWorker.findOne({
      user: req.user.userId,
      isVerified: true
    });

    if (!worker) {
      return res.status(403).json({
        success: false,
        message: "Verified healthcare worker profile not found"
      });
    }

    // Confirm that the mother has an active account
    const mother = await User.findOne({
      _id: motherId,
      role: "MOTHER",
      isActive: true
    });

    if (!mother) {
      return res.status(404).json({
        success: false,
        message: "Active mother account not found"
      });
    }

    // Confirm that the mother belongs to this worker's patient directory
    const relationship = await Appointment.exists({
      mother: motherId,
      healthcareWorker: worker._id
    });

    if (!relationship) {
      return res.status(403).json({
        success: false,
        message: "Mother is not in your patient directory"
      });
    }

    // If an appointment is supplied, verify that it is a missed appointment
    if (appointmentId !== undefined) {
      if (!mongoose.isValidObjectId(appointmentId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid appointment ID"
        });
      }

      const appointment = await Appointment.findOne({
        _id: appointmentId,
        mother: motherId,
        healthcareWorker: worker._id,
        status: "MISSED"
      });

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: "Related missed appointment not found"
        });
      }
    }

    // Create follow-up
    const followUp = await FollowUp.create({
      mother: motherId,
      healthcareWorker: worker._id,
      appointment: appointmentId,
      reason: reason.trim(),
      dueAt: parsedDueAt,
      notes
    });

    return res.status(201).json({
      success: true,
      message: "Follow-up created successfully",
      followUp
    });

  } catch (error) {
    console.error("Create follow-up error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create follow-up"
    });
  }
};


// 2. Healthcare worker views their follow-ups
export const getWorkerFollowUps = async (req, res) => {
  try {
    const worker = await HealthcareWorker.findOne({
      user: req.user.userId
    });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Healthcare worker profile not found"
      });
    }

    const followUps = await FollowUp.find({
      healthcareWorker: worker._id
    })
      .populate("mother", "fullName email phone")
      .populate("appointment", "scheduledAt status reason")
      .sort({ dueAt: 1 });

    return res.status(200).json({
      success: true,
      count: followUps.length,
      followUps
    });

  } catch (error) {
    console.error("Get worker follow-ups error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve follow-ups"
    });
  }
};


// 3. Mother views her own follow-ups
export const getMotherFollowUps = async (req, res) => {
  try {
    const followUps = await FollowUp.find({
      mother: req.user.userId
    })
      .populate({
        path: "healthcareWorker",
        select: "professionalRole specialisations",
        populate: {
          path: "user",
          select: "fullName"
        }
      })
      .populate("appointment", "scheduledAt status reason")
      .sort({ dueAt: 1 });

    return res.status(200).json({
      success: true,
      count: followUps.length,
      followUps
    });

  } catch (error) {
    console.error("Get mother follow-ups error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your follow-ups"
    });
  }
};


// 4. Healthcare worker updates a follow-up
export const updateFollowUp = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, dueAt } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid follow-up ID"
      });
    }

    // Validate supplied fields
    if (
      status === undefined &&
      notes === undefined &&
      dueAt === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update"
      });
    }

    if (
      status !== undefined &&
      !["PENDING", "COMPLETED", "CANCELLED"].includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid follow-up status"
      });
    }

    if (notes !== undefined && typeof notes !== "string") {
      return res.status(400).json({
        success: false,
        message: "Notes must be a text value"
      });
    }

    let parsedDueAt;

    if (dueAt !== undefined) {
      parsedDueAt = new Date(dueAt);

      if (
        Number.isNaN(parsedDueAt.getTime()) ||
        parsedDueAt <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Due date must be a valid future date"
        });
      }
    }

    const worker = await HealthcareWorker.findOne({
      user: req.user.userId
    });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Healthcare worker profile not found"
      });
    }

    const followUp = await FollowUp.findOne({
      _id: id,
      healthcareWorker: worker._id
    });

    if (!followUp) {
      return res.status(404).json({
        success: false,
        message: "Follow-up not found"
      });
    }

    if (status !== undefined) {
      followUp.status = status;

      if (status === "COMPLETED") {
        followUp.completedAt = new Date();
      } else {
        followUp.completedAt = undefined;
      }
    }

    if (notes !== undefined) {
      followUp.notes = notes;
    }

    if (dueAt !== undefined) {
      followUp.dueAt = parsedDueAt;
    }

    await followUp.save();

    return res.status(200).json({
      success: true,
      message: "Follow-up updated successfully",
      followUp
    });

  } catch (error) {
    console.error("Update follow-up error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update follow-up"
    });
  }
};