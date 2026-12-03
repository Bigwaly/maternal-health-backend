import dotenv from "dotenv";
import mongoose from "mongoose";

import User from "../src/modules/auth/user.model.js";
import Facility from "../src/modules/facilities/facility.model.js";
import HealthcareWorker from "../src/modules/healthcare-workers/healthcare-worker.model.js";
import Appointment from "../src/modules/appointments/appointment.model.js";

dotenv.config();

const runSeed = async () => {
  try {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Seed script cannot run in production.");
    }

    await mongoose.connect(process.env.MONGO_URI);

    if (mongoose.connection.name !== "maternal_health_db") {
      throw new Error("Unexpected database. Operation stopped.");
    }

    const mother = await User.findOne({
      email: "reminder-test-mother@mamcare.invalid"
    });

    const workerUser = await User.findOne({
      email: "reminder-test-worker@mamcare.invalid"
    });

    if (!mother || !workerUser) {
      throw new Error("Test mother or worker account not found.");
    }

    const worker = await HealthcareWorker.findOne({
      user: workerUser._id
    });

    const facility = await Facility.findOne({
      name: "MamaCare Reminder Test Facility"
    });

    if (!worker || !facility) {
      throw new Error("Test worker profile or facility not found.");
    }

    const appointment = await Appointment.create({
      mother: mother._id,
      healthcareWorker: worker._id,
      facility: facility._id,
      scheduledAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
      durationMinutes: 30,
      reason: "Reminder cancellation test appointment",
      initiatedBy: "MOTHER",
      status: "REQUESTED"
    });

    console.log("Cancellation test appointment created.");
    console.log("Appointment ID:", appointment._id.toString());
    console.log("Status:", appointment.status);

  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

runSeed();