
import mongoose from "mongoose";

const reminderSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true
    },

    mother: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    reminderType: {
      type: String,
      enum: ["24_HOURS", "1_HOUR"],
      required: true
    },

    channel: {
      type: String,
      enum: ["WHATSAPP"],
      default: "WHATSAPP"
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "PROCESSING",
        "SENT",
        "FAILED",
        "CANCELLED"
      ],
      default: "PENDING"
    },

    scheduledFor: {
      type: Date,
      required: true
    },

    sentAt: {
      type: Date
    },

    errorMessage: {
      type: String,
      trim: true
    }
  },
  { timestamps: true }
);

// Prevent duplicate reminders for the same appointment and type
reminderSchema.index(
  { appointment: 1, reminderType: 1, channel: 1 },
  { unique: true }
);

const Reminder = mongoose.model("Reminder", reminderSchema);

export default Reminder;
