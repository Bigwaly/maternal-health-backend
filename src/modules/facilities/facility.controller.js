
import Facility from "./facility.model.js";

// 1. Register a healthcare facility
export const createFacility = async (req, res) => {
  try {
    const {
      name,
      facilityType,
      address,
      phone,
      email,
      services
    } = req.body;

    if (
      !name ||
      !facilityType ||
      !address?.city ||
      !address?.lga ||
      !address?.state ||
      !phone
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required facility information"
      });
    }

    const facility = await Facility.create({
      name,
      facilityType,
      address,
      phone,
      email,
      services,
      createdBy: req.user.userId
    });

    return res.status(201).json({
      success: true,
      message: "Healthcare facility registered successfully",
      facility
    });
  } catch (error) {
    console.error("Create facility error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register healthcare facility"
    });
  }
};


// 2. Retrieve all facilities
export const getFacilities = async (req, res) => {
  try {
    const facilities = await Facility.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: facilities.length,
      facilities
    });
  } catch (error) {
    console.error("Get facilities error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve healthcare facilities"
    });
  }
};


// 3. Retrieve one facility
export const getFacilityById = async (req, res) => {
  try {
    const facility = await Facility.findById(req.params.id);

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Healthcare facility not found"
      });
    }

    return res.status(200).json({
      success: true,
      facility
    });
  } catch (error) {
    console.error("Get facility error:", error);

    return res.status(400).json({
      success: false,
      message: "Invalid facility ID"
    });
  }
};


// 4. Update facility information

export const updateFacility = async (req, res) => {
  try {
    const {
      name,
      facilityType,
      address,
      phone,
      email,
      services
    } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name;
    if (facilityType !== undefined) updates.facilityType = facilityType;
    if (address !== undefined) updates.address = address;
    if (phone !== undefined) updates.phone = phone;
    if (email !== undefined) updates.email = email;
    if (services !== undefined) updates.services = services;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid facility information provided for update"
      });
    }

    const facility = await Facility.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Healthcare facility not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Healthcare facility updated successfully",
      facility
    });
  } catch (error) {
    console.error("Update facility error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to update facility. Check the supplied information."
    });
  }
};


// 5. Deactivate a facility
export const deactivateFacility = async (req, res) => {
  try {
    const facility = await Facility.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: "Healthcare facility not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Healthcare facility deactivated successfully",
      facility
    });
  } catch (error) {
    console.error("Deactivate facility error:", error);

    return res.status(400).json({
      success: false,
      message: "Invalid facility ID"
    });
  }
};
