import mongoose from "mongoose";
import Package from "../models/Package.js";

// CREATE A NEW TRAVEL PACKAGE (ADMIN / STAFF)
export const createPackage = async (req, res) => {
  try {
    const {
      title,
      description,
      destination,
      duration,
      price,
      maxGroupSize,
      inclusions,
      exclusions,
      itinerary,
      images,
      category,
    } = req.body;

    // Validate required fields
    if (
      !title ||
      !description ||
      !destination ||
      !duration?.days ||
      duration?.nights === undefined ||
      price === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required package details",
      });
    }

    // Generate URL-friendly slug
    const slug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Check duplicate slug
    const existingPackage = await Package.findOne({ slug });

    if (existingPackage) {
      return res.status(409).json({
        success: false,
        message: "A package with this title already exists",
      });
    }

    const newPackage = await Package.create({
      title,
      slug,
      description,
      destination,
      duration,
      price,
      maxGroupSize,
      inclusions,
      exclusions,
      itinerary,
      images,
      category,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Travel package created successfully",
      package: newPackage,
    });
  } catch (error) {
    console.error("Create Package Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Package title already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while creating package",
    });
  }
};

// GET ALL TRAVEL PACKAGES
export const getAllPackages = async (req, res) => {
  try {
    const packages = await Package.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: packages.length,
      packages,
    });
  } catch (error) {
    console.error("Get All Packages Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching packages",
    });
  }
};

// GET SINGLE PACKAGE BY ID
export const getPackageById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const travelPackage = await Package.findById(id);

    if (!travelPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Package fetched successfully",
      package: travelPackage,
    });
  } catch (error) {
    console.error("Get Package Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching package",
    });
  }
};

// UPDATE TRAVEL PACKAGE (ADMIN / STAFF)
export const updatePackage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "destination",
      "duration",
      "price",
      "maxGroupSize",
      "inclusions",
      "exclusions",
      "itinerary",
      "images",
      "category",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "No valid fields provided for update",
      });
    }

    if (updates.title) {
      updates.slug = updates.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
    }

    const updatedPackage = await Package.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Package updated successfully",
      package: updatedPackage,
    });

  } catch (error) {
    console.error("Update Package Error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Package title already exists",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Server error while updating package",
    });
  }
};

// DELETE TRAVEL PACKAGE (ADMIN ONLY)
export const deletePackage = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const deletedPackage = await Package.findByIdAndDelete(id);

    if (!deletedPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully",
    });

  } catch (error) {
    console.error("Delete Package Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting package",
    });
  }
};
