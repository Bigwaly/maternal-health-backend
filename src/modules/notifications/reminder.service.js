
import Appointment from "../appointments/appointment.model.js";
import User from "../auth/user.model.js";
import Reminder from "../follow-ups/reminder.model.js";
import { sendWhatsAppMessage } from "./providers/mock-whatsapp.provider.js";

const REMINDER_INTERVALS = [
  { type: "24_HOURS", milliseconds: 24 * 60 * 60 * 1000 },
  { type: "1_HOUR", milliseconds: 60 * 60 * 1000 }
];

const GRACE_PERIOD_MS = 15 * 60 * 1000;

export const createAppointmentReminders = async () => {
  const now = new Date();

  const appointments = await Appointment.find({
    status: "CONFIRMED",
    scheduledAt: { $gt: now }
  }).select("_id mother scheduledAt");

  for (const appointment of appointments) {
    for (const interval of REMINDER_INTERVALS) {
      const scheduledFor = new Date(
        appointment.scheduledAt.getTime() - interval.milliseconds
      );

      await Reminder.updateOne(
        {
          appointment: appointment._id,
          reminderType: interval.type,
          channel: "WHATSAPP"
        },
        {
                 $setOnInsert: {
            mother: appointment.mother,
            scheduledFor,
            status: "PENDING"
          }
        },
        { upsert: true }
      );
    }
  }
};

export const processDueReminders = async () => {
  const now = new Date();
  const gracePeriodStart = new Date(
    now.getTime() - GRACE_PERIOD_MS
  );

  // Mark reminders interrupted for more than 10 minutes as failed.
  const processingTimeout = new Date(
    now.getTime() - 10 * 60 * 1000
  );

  await Reminder.updateMany(
    {
      status: "PROCESSING",
      updatedAt: { $lt: processingTimeout }
    },
    {
      $set: {
        status: "FAILED",
        errorMessage: "Processing timed out; delivery outcome unknown"
      }
    }
  );

  // Expire reminders that are too late to send.
  await Reminder.updateMany(
    {
      status: "PENDING",
      scheduledFor: { $lt: gracePeriodStart }
    },
    {
      $set: { status: "CANCELLED" }
    }
  );

  // Claim one due reminder at a time.
  while (true) {
    const reminder = await Reminder.findOneAndUpdate(
      {
        status: "PENDING",
        scheduledFor: {
          $gte: gracePeriodStart,
          $lte: now
        }
      },
      {
        $set: { status: "PROCESSING" }
      },
    {
  returnDocument: "after",
  sort: { scheduledFor: 1 }
}
    );

    if (!reminder) break;

    try {
      const appointment = await Appointment.findById(
        reminder.appointment
      );

      if (
        !appointment ||
        appointment.status !== "CONFIRMED" ||
        appointment.scheduledAt <= now
      ) {
        reminder.status = "CANCELLED";
        await reminder.save();
        continue;
      }

      const mother = await User.findOne({
        _id: reminder.mother,
        role: "MOTHER",
        isActive: true,
        isPhoneVerified: true
      });

      if (!mother || !mother.phone) {
        throw new Error(
          "Mother is inactive or has no verified phone number"
        );
      }
const appointmentTime = new Intl.DateTimeFormat("en-NG", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Africa/Lagos"
}).format(appointment.scheduledAt);

      const message =
        reminder.reminderType === "24_HOURS"
          ? `MamaCare+ reminder: You have an appointment in approximately 24 hours (${appointmentTime}).`
          : `MamaCare+ reminder: Your appointment is in approximately 1 hour (${appointmentTime}).`;

      await sendWhatsAppMessage({
        to: mother.phone,
        message
      });

      reminder.status = "SENT";
      reminder.sentAt = new Date();
      reminder.errorMessage = undefined;
      await reminder.save();

    } catch (error) {
      reminder.status = "FAILED";
      reminder.errorMessage = error.message;
      await reminder.save();

      console.error(
        "Reminder processing failed:",
        reminder._id,
        error.message
      );
    }
  }
};

export const runReminderCycle = async () => {
  await createAppointmentReminders();
  await processDueReminders();
};
