import mongoose from "mongoose";
import Appointment from "./appointment.model.js";
import HealthcareWorker from "../healthcare-workers/healthcare-worker.model.js";
import Facility from "../facilities/facility.model.js";
import User from "../auth/user.model.js";
import Reminder from "../follow-ups/reminder.model.js";


// 1. Mother requests an appointment
export const createAppointment = async (req, res) => {
  try {
    const {
      healthcareWorkerId,
      facilityId,
      scheduledAt,
      durationMinutes,
      reason
    } = req.body;

    // Validate required fields
    if (
      !healthcareWorkerId ||
      !facilityId ||
      !scheduledAt ||
      !reason ||
      !reason.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Healthcare worker, facility, appointment date and reason are required"
      });
    }

    // Validate MongoDB IDs
    if (
      !mongoose.isValidObjectId(healthcareWorkerId) ||
      !mongoose.isValidObjectId(facilityId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid healthcare worker or facility ID"
      });
    }

    // Validate appointment date
    const appointmentDate = new Date(scheduledAt);

    if (
      Number.isNaN(appointmentDate.getTime()) ||
      appointmentDate <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Appointment must have a valid future date and time"
      });
    }

    // Validate duration
    if (
      durationMinutes !== undefined &&
      (
        !Number.isInteger(durationMinutes) ||
        durationMinutes < 15 ||
        durationMinutes > 120
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Appointment duration must be between 15 and 120 minutes"
      });
    }

    // Confirm that the facility exists and is active
    const facility = await Facility.findOne({
      _id: facilityId,
      isActive: true
    });

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Active healthcare facility not found"
      });
    }

    const duration = durationMinutes || 30;

    const requestedEnd = new Date(
      appointmentDate.getTime() + duration * 60000
    );

    // An existing appointment can last a maximum of 120 minutes.
    // This gives us the earliest possible overlapping start time.
    const earliestPossibleStart = new Date(
      appointmentDate.getTime() - 120 * 60000
    );

    const session = await mongoose.startSession();

    let appointment;

    try {
      await session.withTransaction(async () => {

        // STEP 1: Atomically lock the healthcare worker's booking record.
        // Incrementing bookingVersion makes simultaneous booking
        // transactions compete to update the same worker document.
        const lockedWorker = await HealthcareWorker.findOneAndUpdate(
          {
            _id: healthcareWorkerId,
            facility: facilityId,
            isVerified: true,
            availabilityStatus: "AVAILABLE"
          },
          {
            $inc: { bookingVersion: 1 }
          },
          {
            returnDocument: "after",
            session
          }
        );

        if (!lockedWorker) {
          const error = new Error(
            "Verified and available healthcare worker not found at this facility"
          );
          error.statusCode = 404;
          throw error;
        }

        // STEP 2: Check for overlapping appointments.
        const existingAppointments = await Appointment.find({
          healthcareWorker: healthcareWorkerId,
          status: { $in: ["REQUESTED", "CONFIRMED"] },
          scheduledAt: {
            $gte: earliestPossibleStart,
            $lt: requestedEnd
          }
        }).session(session);

        const hasConflict = existingAppointments.some((existing) => {
          const existingEnd = new Date(
            existing.scheduledAt.getTime() +
            existing.durationMinutes * 60000
          );

          return (
            existing.scheduledAt < requestedEnd &&
            existingEnd > appointmentDate
          );
        });

        if (hasConflict) {
          const error = new Error(
            "Healthcare worker already has an appointment during this time"
          );
          error.statusCode = 409;
          throw error;
        }

        // STEP 3: Create the appointment inside the same transaction.
        const [createdAppointment] = await Appointment.create(
          [{
            mother: req.user.userId,
            healthcareWorker: healthcareWorkerId,
            facility: facilityId,
            scheduledAt: appointmentDate,
            durationMinutes: duration,
            reason
          }],
          { session }
        );

        appointment = createdAppointment;
      });

    } finally {
      await session.endSession();
    }

    return res.status(201).json({
      success: true,
      message: "Appointment requested successfully",
      appointment
    });

  } catch (error) {
    console.error("Create appointment error:", error);

    // Return intentional booking errors with their correct status codes.
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create appointment"
    });
  }
};


// Healthcare worker schedules an appointment for an existing patient
export const createWorkerAppointment = async (req, res) => {
  try {
    const {
      motherId,
      scheduledAt,
      durationMinutes,
      reason
    } = req.body;

    // Validate required fields
    if (!motherId || !scheduledAt || !reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Mother, appointment date and reason are required"
      });
    }

    // Validate mother ID
    if (!mongoose.isValidObjectId(motherId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid mother ID"
      });
    }

    // Validate appointment date
    const appointmentDate = new Date(scheduledAt);

    if (
      Number.isNaN(appointmentDate.getTime()) ||
      appointmentDate <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Appointment must have a valid future date and time"
      });
    }

    // Validate duration
    if (
      durationMinutes !== undefined &&
      (
        !Number.isInteger(durationMinutes) ||
        durationMinutes < 15 ||
        durationMinutes > 120
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Appointment duration must be between 15 and 120 minutes"
      });
    }

    // Identify the logged-in healthcare worker
    const worker = await HealthcareWorker.findOne({
      user: req.user.userId,
      isVerified: true
    });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Verified healthcare worker profile not found"
      });
    }

    // Confirm the mother has an active account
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

    // Confirm the mother already belongs to this worker's directory
    const existingRelationship = await Appointment.exists({
      mother: motherId,
      healthcareWorker: worker._id
    });

    if (!existingRelationship) {
      return res.status(403).json({
        success: false,
        message: "You can only schedule appointments for mothers in your patient directory"
      });
    }

    // Confirm the worker's facility is active
    const facility = await Facility.findOne({
      _id: worker.facility,
      isActive: true
    });

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Active healthcare facility not found"
      });
    }

    const duration = durationMinutes || 30;

    const requestedEnd = new Date(
      appointmentDate.getTime() + duration * 60000
    );

    const earliestPossibleStart = new Date(
      appointmentDate.getTime() - 120 * 60000
    );

    const session = await mongoose.startSession();

    let appointment;

    try {
      await session.withTransaction(async () => {

        // Lock the worker's booking record
        const lockedWorker = await HealthcareWorker.findOneAndUpdate(
          {
            _id: worker._id,
            isVerified: true,
            availabilityStatus: "AVAILABLE"
          },
          {
            $inc: { bookingVersion: 1 }
          },
          {
            returnDocument: "after",
            session
          }
        );

        if (!lockedWorker) {
          const error = new Error(
            "Healthcare worker is not currently available"
          );
          error.statusCode = 409;
          throw error;
        }

        // Check for overlapping appointments
        const existingAppointments = await Appointment.find({
          healthcareWorker: worker._id,
          status: { $in: ["REQUESTED", "CONFIRMED"] },
          scheduledAt: {
            $gte: earliestPossibleStart,
            $lt: requestedEnd
          }
        }).session(session);

        const hasConflict = existingAppointments.some((existing) => {
          const existingEnd = new Date(
            existing.scheduledAt.getTime() +
            existing.durationMinutes * 60000
          );

          return (
            existing.scheduledAt < requestedEnd &&
            existingEnd > appointmentDate
          );
        });

        if (hasConflict) {
          const error = new Error(
            "Healthcare worker already has an appointment during this time"
          );
          error.statusCode = 409;
          throw error;
        }

        // Create the worker-initiated appointment
        const [createdAppointment] = await Appointment.create(
          [{
            mother: motherId,
            healthcareWorker: worker._id,
            facility: worker.facility,
            scheduledAt: appointmentDate,
            durationMinutes: duration,
            reason,
            initiatedBy: "HEALTH_WORKER",
            status: "REQUESTED"
          }],
          { session }
        );

        appointment = createdAppointment;
      });

    } finally {
      await session.endSession();
    }

    return res.status(201).json({
      success: true,
      message: "Appointment proposed successfully. Awaiting mother's response",
      appointment
    });

  } catch (error) {
    console.error("Create worker appointment error:", error);

    if (error.statusCode) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to schedule appointment"
    });
  }
};


// 2. Mother views her appointments
export const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      mother: req.user.userId
    })
      .populate("healthcareWorker")
      .populate("facility")
      .sort({ scheduledAt: 1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    console.error("Get mother appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve appointments"
    });
  }
};


// 3. Healthcare worker views assigned appointments
export const getWorkerAppointments = async (req, res) => {
  try {
    const worker = await HealthcareWorker.findOne({
      user: req.user.userId
    });

    // TEMPORARY BYPASS FOR FRONTEND TESTING
    if (!worker) {
      return res.status(200).json({
        success: true,
        count: 0,
        appointments: []
      });
    }

    const appointments = await Appointment.find({
      healthcareWorker: worker._id
    })
      .populate("mother", "fullName email phone")
      .populate("facility", "name address phone")
      .sort({ scheduledAt: 1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments
    });

  } catch (error) {
    console.error("Get worker appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve healthcare worker appointments"
    });
  }
};


// 4. Healthcare worker responds to an appointment
export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, responseNote } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    const allowedStatuses = ["CONFIRMED", "REJECTED", "COMPLETED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status"
      });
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

    const appointment = await Appointment.findOne({
      _id: id,
      healthcareWorker: worker._id
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    // Prevent completion before the scheduled appointment ends
    if (
      status === "COMPLETED" &&
      Date.now() <
        appointment.scheduledAt.getTime() +
        appointment.durationMinutes * 60000
    ) {
      return res.status(400).json({
        success: false,
        message: "An appointment cannot be completed before its scheduled end time"
      });
    }

    // Healthcare workers can only confirm or reject
    // appointments initiated by mothers.
    if (
      ["CONFIRMED", "REJECTED"].includes(status) &&
      appointment.initiatedBy !== "MOTHER"
    ) {
      return res.status(403).json({
        success: false,
        message: "Only the mother can respond to this appointment proposal"
      });
    }

    // Completion is allowed only for confirmed appointments.
    if (
      status === "COMPLETED" &&
      appointment.status !== "CONFIRMED"
    ) {
      return res.status(400).json({
        success: false,
        message: "Only confirmed appointments can be completed"
      });
    }

    // Confirming or rejecting is allowed only while REQUESTED.
    if (
      ["CONFIRMED", "REJECTED"].includes(status) &&
      appointment.status !== "REQUESTED"
    ) {
      return res.status(400).json({
        success: false,
        message: "Only requested appointments can be confirmed or rejected"
      });
    }

    appointment.status = status;

    if (responseNote !== undefined) {
      appointment.responseNote = responseNote;
    }

    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment status updated successfully",
      appointment
    });

  } catch (error) {
    console.error("Update appointment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment status"
    });
  }
};


// Healthcare worker marks a confirmed appointment as missed
export const markAppointmentAsMissed = async (req, res) => {
  try {
    const { id } = req.params;
    const { missedNote } = req.body;

    // Validate appointment ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    // Identify the logged-in healthcare worker
    const worker = await HealthcareWorker.findOne({
      user: req.user.userId
    });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Healthcare worker profile not found"
      });
    }

    // Find appointment assigned to this worker
    const appointment = await Appointment.findOne({
      _id: id,
      healthcareWorker: worker._id
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

    // Only confirmed appointments can be marked missed
    if (appointment.status !== "CONFIRMED") {
      return res.status(400).json({
        success: false,
        message: "Only confirmed appointments can be marked as missed"
      });
    }

    // Appointment must have reached its scheduled end time
    const scheduledEndTime =
      appointment.scheduledAt.getTime() +
      appointment.durationMinutes * 60000;

    if (Date.now() < scheduledEndTime) {
      return res.status(400).json({
        success: false,
        message: "Appointment cannot be marked missed before its scheduled end time"
      });
    }

    // Save missed appointment details
    appointment.status = "MISSED";
    appointment.missedAt = new Date();

    if (missedNote !== undefined) {
      appointment.missedNote = missedNote;
    }

    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Appointment marked as missed successfully",
      appointment
    });

  } catch (error) {
    console.error("Mark appointment missed error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to mark appointment as missed"
    });
  }
};

// Mother responds to an appointment proposed by a healthcare worker
export const respondToWorkerAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, responseNote } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    if (!["CONFIRMED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "You can only confirm or reject an appointment"
      });
    }

    const appointment = await Appointment.findOne({
      _id: id,
      mother: req.user.userId,
      initiatedBy: "HEALTH_WORKER"
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Worker-proposed appointment not found"
      });
    }

    if (appointment.status !== "REQUESTED") {
      return res.status(400).json({
        success: false,
        message: "This appointment has already been responded to or is no longer available"
      });
    }

    appointment.status = status;

    if (responseNote !== undefined) {
      appointment.responseNote = responseNote;
    }

    await appointment.save();

    return res.status(200).json({
      success: true,
      message: `Appointment ${status.toLowerCase()} successfully`,
      appointment
    });

  } catch (error) {
    console.error("Mother appointment response error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to respond to appointment"
    });
  }
};


// 5. Mother cancels her appointment
export const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID"
      });
    }

    const appointment = await Appointment.findOne({
      _id: id,
      mother: req.user.userId
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found"
      });
    }

   
    if (!["REQUESTED", "CONFIRMED"].includes(appointment.status)) {
      return res.status(400).json({
        success: false,
        message: "This appointment cannot be cancelled"
      });
    }

    appointment.status = "CANCELLED";

    await appointment.save();

    // Cancel any pending reminders for this appointment.
    await Reminder.updateMany(
      {
        appointment: appointment._id,
        status: "PENDING"
      },
      {
        $set: {
          status: "CANCELLED"
        }
      }
    );

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment
    });

  } catch (error) {
    console.error("Cancel appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel appointment"
    });
  }
};