
import mongoose from "mongoose";
import Package from "../models/Package.js";

import {
  uploadToCloudinary,
  deleteFromCloudinary,
} from "../utils/cloudinaryHelpers.js";

// Parse JSON fields sent through multipart/form-data
const parseField = (value) => {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
};

// Upload multiple images to Cloudinary
const uploadPackageImages = async (files) => {
  const uploadedImages = [];

  try {
    for (const file of files || []) {
      const image = await uploadToCloudinary(file.buffer);
      uploadedImages.push(image);
    }

    return uploadedImages;
  } catch (error) {
    // Clean up successfully uploaded images if a later upload fails
    await Promise.allSettled(
      uploadedImages.map((image) =>
        deleteFromCloudinary(image.publicId)
      )
    );

    throw error;
  }
};

// Clean up newly uploaded images after a database failure
const cleanupUploadedImages = async (images) => {
  await Promise.allSettled(
    images.map((image) =>
      deleteFromCloudinary(image.publicId)
    )
  );
};

// CREATE A NEW TRAVEL PACKAGE (ADMIN / STAFF)
export const createPackage = async (req, res) => {
  let uploadedImages = [];

  try {
    const {
      title,
      description,
      destination,
      price,
      maxGroupSize,
      category,
    } = req.body;

    const duration = parseField(req.body.duration);
    const inclusions = parseField(req.body.inclusions);
    const exclusions = parseField(req.body.exclusions);
    const itinerary = parseField(req.body.itinerary);

    // Validate required fields
    if (
      !title ||
      !description ||
      !destination ||
      !duration?.days ||
      duration?.nights === undefined ||
      price === undefined ||
      Number.isNaN(Number(price))
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required package details",
      });
    }

    if (
      !Number.isInteger(Number(duration.days)) ||
      Number(duration.days) < 1 ||
      !Number.isInteger(Number(duration.nights)) ||
      Number(duration.nights) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid package duration",
      });
    }

    if (
      inclusions !== undefined &&
      !Array.isArray(inclusions)
    ) {
      return res.status(400).json({
        success: false,
        message: "Inclusions must be an array",
      });
    }

    if (
      exclusions !== undefined &&
      !Array.isArray(exclusions)
    ) {
      return res.status(400).json({
        success: false,
        message: "Exclusions must be an array",
      });
    }

    if (
      itinerary !== undefined &&
      !Array.isArray(itinerary)
    ) {
      return res.status(400).json({
        success: false,
        message: "Itinerary must be an array",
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

    // Upload images
    uploadedImages = await uploadPackageImages(req.files);

    const newPackage = await Package.create({
      title,
      slug,
      description,
      destination,
      duration: {
        days: Number(duration.days),
        nights: Number(duration.nights),
      },
      price: Number(price),
      maxGroupSize,
      inclusions,
      exclusions,
      itinerary,
      images: uploadedImages,
      category,
      createdBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: "Travel package created successfully",
      package: newPackage,
    });
  } catch (error) {
    await cleanupUploadedImages(uploadedImages);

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
  let uploadedImages = [];

  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID",
      });
    }

    const existingPackage = await Package.findById(id);

    if (!existingPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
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
      "category",
      "isActive",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = parseField(req.body[field]);
      }
    }

    if (
      updates.duration !== undefined &&
      (
        !updates.duration ||
        !Number.isInteger(Number(updates.duration.days)) ||
        Number(updates.duration.days) < 1 ||
        !Number.isInteger(Number(updates.duration.nights)) ||
        Number(updates.duration.nights) < 0
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid package duration",
      });
    }

    if (updates.price !== undefined) {
      if (
        updates.price === "" ||
        !Number.isFinite(Number(updates.price)) ||
        Number(updates.price) < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid package price",
        });
      }

      updates.price = Number(updates.price);
    }

    if (updates.inclusions !== undefined && !Array.isArray(updates.inclusions)) {
      return res.status(400).json({
        success: false,
        message: "Inclusions must be an array",
      });
    }

    if (updates.exclusions !== undefined && !Array.isArray(updates.exclusions)) {
      return res.status(400).json({
        success: false,
        message: "Exclusions must be an array",
      });
    }

    if (updates.itinerary !== undefined && !Array.isArray(updates.itinerary)) {
      return res.status(400).json({
        success: false,
        message: "Itinerary must be an array",
      });
    }

    if (updates.title) {
      updates.slug = updates.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const duplicateSlug = await Package.findOne({
        slug: updates.slug,
        _id: { $ne: id },
      });

      if (duplicateSlug) {
        return res.status(409).json({
          success: false,
          message: "A package with this title already exists",
        });
      }
    }

    // Upload and append new images
    uploadedImages = await uploadPackageImages(req.files);

    updates.images = [
      ...existingPackage.images,
      ...uploadedImages,
    ];

    Object.assign(existingPackage, updates);

    await existingPackage.save();

    return res.status(200).json({
      success: true,
      message: "Package updated successfully",
      package: existingPackage,
    });
  } catch (error) {
    await cleanupUploadedImages(uploadedImages);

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

// DELETE ONE IMAGE FROM A PACKAGE
export const deletePackageImage = async (req, res) => {
  try {
    const { id, imageId } = req.params;

    if (
      !mongoose.isValidObjectId(id) ||
      !mongoose.isValidObjectId(imageId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid package ID or image ID",
      });
    }

    const travelPackage = await Package.findById(id);

    if (!travelPackage) {
      return res.status(404).json({
        success: false,
        message: "Package not found",
      });
    }

    const image = travelPackage.images.id(imageId);

    if (!image) {
      return res.status(404).json({
        success: false,
        message: "Package image not found",
      });
    }

    // Delete from Cloudinary first
    const result = await deleteFromCloudinary(image.publicId);

    if (result.result !== "ok" && result.result !== "not found") {
      return res.status(502).json({
        success: false,
        message: "Could not delete image from Cloudinary",
      });
    }

    image.deleteOne();
    await travelPackage.save();

    return res.status(200).json({
      success: true,
      message: "Package image deleted successfully",
      package: travelPackage,
    });
  } catch (error) {
    console.error("Delete Package Image Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting package image",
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

    // Delete associated images from Cloudinary
    const deletionResults = await Promise.allSettled(
      deletedPackage.images.map((image) =>
        deleteFromCloudinary(image.publicId)
      )
    );

    const failedDeletions = deletionResults.filter(
      (result) => result.status === "rejected"
    ).length;

    return res.status(200).json({
      success: true,
      message: "Package deleted successfully",
      imageCleanup: {
        total: deletedPackage.images.length,
        failed: failedDeletions,
      },
    });
  } catch (error) {
    console.error("Delete Package Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting package",
    });
  }
};
