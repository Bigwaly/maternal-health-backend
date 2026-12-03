import mongoose from "mongoose";

const followUpSchema = new mongoose.Schema(
  {
    mother: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    healthcareWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HealthcareWorker",
      required: true
    },

    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment"
    },

    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    dueAt: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: ["PENDING", "COMPLETED", "CANCELLED"],
      default: "PENDING",
      required: true
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 2000
    },

    completedAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

followUpSchema.index({ mother: 1, dueAt: 1 });
followUpSchema.index({ healthcareWorker: 1, dueAt: 1 });
followUpSchema.index({ status: 1, dueAt: 1 });

const FollowUp = mongoose.model("FollowUp", followUpSchema);

export default FollowUp;