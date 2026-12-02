
import mongoose from "mongoose";
import Pregnancy from "./pregnancy.model.js";
import User from "../auth/user.model.js";

// Calculate estimated due date from the last menstrual period
const calculateEDD = (lmp) => {
  const dueDate = new Date(lmp);
  dueDate.setUTCDate(dueDate.getUTCDate() + 280);
  return dueDate;
};

// 1. Register a pregnancy
export const createPregnancy = async (req, res) => {
  try {
    const { lastMenstrualPeriod } = req.body;

    if (!lastMenstrualPeriod) {
      return res.status(400).json({
        success: false,
        message: "Last menstrual period is required"
      });
    }

    const lmp = new Date(lastMenstrualPeriod);

    if (Number.isNaN(lmp.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid last menstrual period date"
      });
    }

    if (lmp > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Last menstrual period cannot be in the future"
      });
    }

    const mother = await User.findOne({
      _id: req.user.userId,
      role: "MOTHER",
      isActive: true
    });

    if (!mother) {
      return res.status(403).json({
        success: false,
        message: "Only active mother accounts can register pregnancies"
      });
    }

    const estimatedDueDate = calculateEDD(lmp);

    const pregnancy = await Pregnancy.create({
      mother: mother._id,
      lastMenstrualPeriod: lmp,
      estimatedDueDate
    });

    return res.status(201).json({
      success: true,
      message: "Pregnancy registered successfully",
      pregnancy
    });

  } catch (error) {
    console.error("Create pregnancy error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register pregnancy"
    });
  }
};


// 2. Retrieve all pregnancies belonging to the logged-in mother
export const getMyPregnancies = async (req, res) => {
  try {
    const pregnancies = await Pregnancy.find({
      mother: req.user.userId
    }).sort({ createdAt: -1 });

    const results = pregnancies.map((pregnancy) => {
      const daysPregnant = Math.max(
        0,
        Math.floor(
          (Date.now() - new Date(pregnancy.lastMenstrualPeriod).getTime())
          / (1000 * 60 * 60 * 24)
        )
      );

      return {
        ...pregnancy.toObject(),
        gestationalAge: {
          weeks: Math.floor(daysPregnant / 7),
          days: daysPregnant % 7
        }
      };
    });

    return res.status(200).json({
      success: true,
      count: results.length,
      pregnancies: results
    });

  } catch (error) {
    console.error("Get pregnancies error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve pregnancy records"
    });
  }
};


// 3. Retrieve one pregnancy by ID
export const getPregnancyById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pregnancy ID"
      });
    }

    const pregnancy = await Pregnancy.findOne({
      _id: id,
      mother: req.user.userId
    });

    if (!pregnancy) {
      return res.status(404).json({
        success: false,
        message: "Pregnancy record not found"
      });
    }

    return res.status(200).json({
      success: true,
      pregnancy
    });

  } catch (error) {
    console.error("Get pregnancy error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve pregnancy record"
    });
  }
};


// 4. Update permitted pregnancy information
export const updatePregnancy = async (req, res) => {
  try {
    const { id } = req.params;
    const { lastMenstrualPeriod } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pregnancy ID"
      });
    }

    if (!lastMenstrualPeriod) {
      return res.status(400).json({
        success: false,
        message: "Last menstrual period is required"
      });
    }

    const lmp = new Date(lastMenstrualPeriod);

    if (Number.isNaN(lmp.getTime()) || lmp > new Date()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid last menstrual period date"
      });
    }

    const pregnancy = await Pregnancy.findOneAndUpdate(
      {
        _id: id,
        mother: req.user.userId,
        pregnancyStatus: "ONGOING"
      },
      {
        lastMenstrualPeriod: lmp,
        estimatedDueDate: calculateEDD(lmp)
      },
      {
        returnDocument: "after",
        runValidators: true
      }
    );

    if (!pregnancy) {
      return res.status(404).json({
        success: false,
        message: "Active pregnancy record not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Pregnancy record updated successfully",
      pregnancy
    });

  } catch (error) {
    console.error("Update pregnancy error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update pregnancy record"
    });
  }
};
