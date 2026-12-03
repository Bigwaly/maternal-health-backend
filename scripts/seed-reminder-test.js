
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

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

    if (!process.env.SEED_TEST_PASSWORD || !process.env.SEED_TEST_PHONE) {
      throw new Error("Missing SEED_TEST_PASSWORD or SEED_TEST_PHONE in .env");
    }

    await mongoose.connect(process.env.MONGO_URI);

    if (mongoose.connection.name !== "maternal_health_db") {
      throw new Error("Unexpected database. Seed operation stopped.");
    }

    console.log("Connected to:", mongoose.connection.name);

    const passwordHash = await bcrypt.hash(
      process.env.SEED_TEST_PASSWORD,
      12
    );

    // 1. Create or reuse the test mother.
    let mother = await User.findOne({
      email: "reminder-test-mother@mamcare.invalid"
    });

    if (mother && mother.role !== "MOTHER") {
      throw new Error("Mother test email belongs to another role.");
    }

    if (!mother) {
      mother = await User.create({
        fullName: "MamaCare Reminder Test Mother",
        email: "reminder-test-mother@mamcare.invalid",
        phone: process.env.SEED_TEST_PHONE,
        passwordHash,
        role: "MOTHER",
        isActive: true,
        isPhoneVerified: true,
        isEmailVerified: true
      });
    } else {
      mother.isActive = true;
      mother.isPhoneVerified = true;
      await mother.save();
    }

    // 2. Create or reuse the test facility.
    let facility = await Facility.findOne({
      name: "MamaCare Reminder Test Facility",
      facilityType: "CLINIC"
    });

    if (!facility) {
      facility = await Facility.create({
        name: "MamaCare Reminder Test Facility",
        facilityType: "CLINIC",
        address: {
          street: "Test Street",
          city: "Abuja",
          lga: "Municipal Area Council",
          state: "FCT"
        },
        phone: process.env.SEED_TEST_PHONE,
        services: ["ANTENATAL_CARE"],
        isActive: true
      });
    }

    // 3. Create or reuse the healthcare worker's user account.
    let workerUser = await User.findOne({
      email: "reminder-test-worker@mamcare.invalid"
    });

    if (workerUser && workerUser.role !== "HEALTH_WORKER") {
      throw new Error("Worker test email belongs to another role.");
    }

    if (!workerUser) {
      workerUser = await User.create({
        fullName: "MamaCare Reminder Test Worker",
        email: "reminder-test-worker@mamcare.invalid",
        phone: "08000000001",
        passwordHash,
        role: "HEALTH_WORKER",
        isActive: true,
        isEmailVerified: true
      });
    } else {
      workerUser.isActive = true;
      await workerUser.save();
    }

    // 4. Create or reuse the healthcare worker profile.
    let worker = await HealthcareWorker.findOne({
      user: workerUser._id
    });

    if (!worker) {
      worker = await HealthcareWorker.create({
        user: workerUser._id,
        facility: facility._id,
        professionalRole: "MIDWIFE",
        registrationNumber: "MAMA-REMINDER-TEST-001",
        qualifications: ["Test qualification"],
        yearsOfExperience: 2,
        availabilityStatus: "AVAILABLE",
        isVerified: true
      });
    } else {
      worker.facility = facility._id;
      worker.availabilityStatus = "AVAILABLE";
      worker.isVerified = true;
      await worker.save();
    }

    // 5. Create a future appointment in REQUESTED status.
    const reason = "Reminder scheduler test appointment";

    let appointment = await Appointment.findOne({
      mother: mother._id,
      healthcareWorker: worker._id,
      reason
    });

    if (!appointment) {
      appointment = await Appointment.create({
        mother: mother._id,
        healthcareWorker: worker._id,
        facility: facility._id,
        scheduledAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
        durationMinutes: 30,
        reason,
        initiatedBy: "MOTHER",
        status: "REQUESTED"
      });
    }

    console.log("\nReminder test seed completed.");
    console.log("Mother:", mother.email);
    console.log("Healthcare worker:", workerUser.email);
    console.log("Facility:", facility.name);
    console.log("Appointment ID:", appointment._id.toString());
    console.log("Appointment status:", appointment.status);
    console.log("Appointment date:", appointment.scheduledAt.toISOString());

  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

runSeed();
