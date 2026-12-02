
import mongoose from "mongoose";

import MaternalRecord from "./maternal-record.model.js";
import Appointment from "../appointments/appointment.model.js";
import Pregnancy from "../pregnancies/pregnancy.model.js";
import HealthcareWorker from "../healthcare-workers/healthcare-worker.model.js";

// 1. Healthcare worker creates a maternal health record
export const createMaternalRecord = async (req, res) => {
  try {
    const {
      appointmentId,
      gestationalAgeWeeks,
      observations,
      clinicalNotes,
      diagnosis,
      treatmentPlan,
      medicationNotes,
      nextVisitDate
    } = req.body;

// Validate text fields.
const textFields = {
  clinicalNotes,
  diagnosis,
  treatmentPlan,
  medicationNotes
};

for (const [field, value] of Object.entries(textFields)) {
  if (value !== undefined && typeof value !== "string") {
    return res.status(400).json({
      success: false,
      message: `${field} must be a text value`
    });
  }
}

// Validate gestational age.
if (
  gestationalAgeWeeks !== undefined &&
  (
    typeof gestationalAgeWeeks !== "number" ||
    !Number.isFinite(gestationalAgeWeeks) ||
    gestationalAgeWeeks < 0 ||
    gestationalAgeWeeks > 45
  )
) {
  return res.status(400).json({
    success: false,
    message: "Gestational age must be a number between 0 and 45 weeks"
  });
}

// Validate observations.
if (
  observations !== undefined &&
  (
    observations === null ||
    typeof observations !== "object" ||
    Array.isArray(observations)
  )
) {
  return res.status(400).json({
    success: false,
    message: "Observations must be a valid object"
  });
}

// Check that at least one clinical detail was provided.
const hasClinicalInformation =
  gestationalAgeWeeks !== undefined ||
  (observations && Object.keys(observations).length > 0) ||
  Object.values(textFields).some(
    value => typeof value === "string" && value.trim().length > 0
  );

if (!hasClinicalInformation) {
  return res.status(400).json({
    success: false,
    message: "At least one clinical observation or note is required"
  });
}

    if (!appointmentId || !mongoose.isValidObjectId(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: "A valid appointment ID is required"
      });
    }

    // Find the logged-in healthcare worker's profile.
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

    // Confirm that the appointment belongs to this worker.
 const appointment = await Appointment.findOne({
  _id: appointmentId,
  healthcareWorker: worker._id,
  status: { $in: ["CONFIRMED", "COMPLETED"] },
  scheduledAt: { $lte: new Date() }
});

    if (!appointment) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to create a record for this appointment"
      });
    }

// Confirm that the appointment's scheduled duration has ended.
const appointmentEndTime = new Date(
  appointment.scheduledAt.getTime() +
  appointment.durationMinutes * 60 * 1000
);

if (appointmentEndTime > new Date()) {
  return res.status(400).json({
    success: false,
    message: "A maternal record can only be created after the appointment has ended"
  });
}

    // Confirm that the mother has an ongoing pregnancy.
    const pregnancy = await Pregnancy.findOne({
      mother: appointment.mother,
      pregnancyStatus: "ONGOING"
    }).sort({ createdAt: -1 });

    if (!pregnancy) {
      return res.status(404).json({
        success: false,
        message: "No ongoing pregnancy found for this mother"
      });
    }

    // Prevent duplicate clinical records for one appointment.
    const existingRecord = await MaternalRecord.findOne({
      appointment: appointment._id
    });

    if (existingRecord) {
      return res.status(409).json({
        success: false,
        message: "A maternal health record already exists for this appointment"
      });
    }

    // Validate optional next visit date.
    let parsedNextVisitDate;

    if (nextVisitDate !== undefined && nextVisitDate !== null) {
      parsedNextVisitDate = new Date(nextVisitDate);

      if (
        Number.isNaN(parsedNextVisitDate.getTime()) ||
        parsedNextVisitDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Next visit date must be a valid future date"
        });
      }
    }

    // Create the clinical record using trusted database relationships.
    const maternalRecord = await MaternalRecord.create({
      mother: appointment.mother,
      pregnancy: pregnancy._id,
      healthcareWorker: worker._id,
      facility: appointment.facility,
      appointment: appointment._id,
      visitDate: new Date(),
      gestationalAgeWeeks,
      observations,
      clinicalNotes,
      diagnosis,
      treatmentPlan,
      medicationNotes,
      nextVisitDate: parsedNextVisitDate,
      recordedBy: req.user.userId
    });

    return res.status(201).json({
      success: true,
      message: "Maternal health record created successfully",
      maternalRecord
    });

  } catch (error) {
    console.error("Create maternal record error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "A record already exists for this appointment"
      });
    }

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid maternal health record information"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create maternal health record"
    });
  }
};


// 2. Mother views her own maternal health records
export const getMyMaternalRecords = async (req, res) => {
  try {
    const records = await MaternalRecord.find({
      mother: req.user.userId
    })
     .populate("pregnancy", "lastMenstrualPeriod estimatedDueDate pregnancyStatus")
.populate({
  path: "healthcareWorker",
  select: "professionalRole specialisations yearsOfExperience",
  populate: {
    path: "user",
    select: "fullName"
  }
})
.populate("facility", "name facilityType address phone")
      .sort({ visitDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      maternalRecords: records
    });

  } catch (error) {
    console.error("Get mother maternal records error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve maternal health records"
    });
  }
};


// 3. Healthcare worker views records they created
export const getWorkerMaternalRecords = async (req, res) => {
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

   const records = await MaternalRecord.find({
  healthcareWorker: worker._id
})
  .populate("mother", "fullName")
  .populate(
    "pregnancy",
    "lastMenstrualPeriod estimatedDueDate pregnancyStatus"
  )
  .populate("facility", "name facilityType address")
  .sort({ visitDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      maternalRecords: records
    });

  } catch (error) {
    console.error("Get worker maternal records error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve healthcare worker maternal records"
    });
  }
};


// 4. Mother views records for a specific pregnancy
export const getPregnancyMaternalRecords = async (req, res) => {
  try {
    const { pregnancyId } = req.params;

    if (!mongoose.isValidObjectId(pregnancyId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pregnancy ID"
      });
    }

    // Confirm that this pregnancy belongs to the logged-in mother.
    const pregnancy = await Pregnancy.findOne({
      _id: pregnancyId,
      mother: req.user.userId
    });

    if (!pregnancy) {
      return res.status(404).json({
        success: false,
        message: "Pregnancy not found"
      });
    }

    const records = await MaternalRecord.find({
      pregnancy: pregnancy._id,
      mother: req.user.userId
    })
      .populate("healthcareWorker")
      .populate("facility")
      .sort({ visitDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      maternalRecords: records
    });

  } catch (error) {
    console.error("Get pregnancy maternal records error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve pregnancy records"
    });
  }
};
