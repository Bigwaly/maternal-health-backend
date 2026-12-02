
import mongoose from "mongoose";

const maternalRecordSchema = new mongoose.Schema(
  {
    mother: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    pregnancy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Pregnancy",
      required: true
    },

    healthcareWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HealthcareWorker",
      required: true
    },

    facility: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Facility",
      required: true
    },

   appointment: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Appointment",
  required: true
},

    visitDate: {
      type: Date,
      default: Date.now,
      required: true
    },

    gestationalAgeWeeks: {
      type: Number,
      min: 0,
      max: 45
    },

    observations: {
   bloodPressure: {
  systolic: {
    type: Number,
    min: 0
  },
  diastolic: {
    type: Number,
    min: 0
  }
},

      weightKg: {
        type: Number,
        min: 0
      },

      temperatureCelsius: {
        type: Number,
        min: 0
      },

      fetalHeartRate: {
        type: Number,
        min: 0
      }
    },

    clinicalNotes: {
      type: String,
      trim: true,
      maxlength: 3000
    },

    diagnosis: {
      type: String,
      trim: true,
      maxlength: 1000
    },

    treatmentPlan: {
      type: String,
      trim: true,
      maxlength: 2000
    },

    medicationNotes: {
      type: String,
      trim: true,
      maxlength: 2000
    },

    nextVisitDate: {
      type: Date
    },

    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

maternalRecordSchema.index({ mother: 1, visitDate: -1 });
maternalRecordSchema.index({ pregnancy: 1, visitDate: -1 });
maternalRecordSchema.index({ healthcareWorker: 1, visitDate: -1 });

maternalRecordSchema.index({ appointment: 1 }, { unique: true });

const MaternalRecord = mongoose.model(
  "MaternalRecord",
  maternalRecordSchema
);

export default MaternalRecord;
