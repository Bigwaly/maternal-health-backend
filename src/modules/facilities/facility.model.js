
import mongoose from "mongoose";

const facilitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    facilityType: {
      type: String,
      required: true,
      enum: [
        "HOSPITAL",
        "CLINIC",
        "PRIMARY_HEALTHCARE_CENTRE",
        "MATERNITY_HOME",
        "OTHER"
      ]
    },

    address: {
      street: {
        type: String,
        trim: true
      },
      city: {
        type: String,
        required: true,
        trim: true
      },
      lga: {
        type: String,
        required: true,
        trim: true
      },
      state: {
        type: String,
        required: true,
        trim: true
      }
    },

    phone: {
      type: String,
      required: true,
      trim: true
    },

    email: {
      type: String,
      lowercase: true,
      trim: true
    },

    services: [{
      type: String,
      trim: true
    }],

    isActive: {
      type: Boolean,
      default: true
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  {
    timestamps: true
  }
);

const Facility = mongoose.model("Facility", facilitySchema);

export default Facility;
