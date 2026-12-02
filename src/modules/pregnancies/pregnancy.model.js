
import mongoose from "mongoose";

const pregnancySchema = new mongoose.Schema(
  {
    mother: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    lastMenstrualPeriod: {
      type: Date,
      required: true
    },

    estimatedDueDate: {
      type: Date,
      required: true
    },

    pregnancyStatus: {
      type: String,
      enum: [
        "ONGOING",
        "COMPLETED",
        "ENDED"
      ],
      default: "ONGOING"
    }
  },
  {
    timestamps: true
  }
);

const Pregnancy = mongoose.model(
  "Pregnancy",
  pregnancySchema
);

export default Pregnancy;
