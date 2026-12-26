import mongoose from "mongoose";
import Quotation from "../models/Quotation.js";
import Enquiry from "../models/Enquiry.js";

// Create quotation for a customer enquiry
export const createQuotation = async (req, res) => {
  try {
    const {
      enquiryId,
      totalPrice,
      costBreakdown,
      itinerary,
      inclusions,
      exclusions,
      validUntil,
    } = req.body;

    // Check required fields
    if (
      !enquiryId ||
      totalPrice === undefined ||
      totalPrice === null ||
      !validUntil
    ) {
      return res.status(400).json({
        success: false,
        message: "Enquiry ID, total price and validity date are required",
      });
    }

    // Validate enquiry ID
    if (!mongoose.isValidObjectId(enquiryId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID",
      });
    }

    // Validate total price
    if (
      typeof totalPrice !== "number" ||
      !Number.isFinite(totalPrice) ||
      totalPrice < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Total price must be a valid non-negative number",
      });
    }

    // Validate quotation expiry date
    const expiryDate = new Date(validUntil);

    if (
      Number.isNaN(expiryDate.getTime()) ||
      expiryDate <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid until date must be a future date",
      });
    }

    // Find the customer's enquiry
    const enquiry = await Enquiry.findById(enquiryId);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    // Do not create quotations for closed enquiries
    if (["rejected", "cancelled"].includes(enquiry.status)) {
      return res.status(400).json({
        success: false,
        message: "Cannot create quotation for a closed enquiry",
      });
    }

    // Check whether quotation already exists
    const existingQuotation = await Quotation.findOne({
      enquiry: enquiryId,
    });

    if (existingQuotation) {
      return res.status(409).json({
        success: false,
        message: "Quotation already exists for this enquiry",
      });
    }

    // Create quotation
    const quotation = await Quotation.create({
      enquiry: enquiry._id,
      customer: enquiry.customer,
      createdBy: req.user._id,
      totalPrice,
      costBreakdown,
      itinerary,
      inclusions,
      exclusions,
      validUntil: expiryDate,
      status: "draft",
    });

    return res.status(201).json({
      success: true,
      message: "Quotation created successfully",
      quotation,
    });
  } catch (error) {
    // Handle duplicate quotation
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Quotation already exists for this enquiry",
      });
    }

    console.error("Create Quotation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating quotation",
    });
  }
};

// Get all quotations (Admin / Staff)
export const getAllQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find()
      .populate("customer", "name email phone")
      .populate("createdBy", "name email")
      .populate("enquiry")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: quotations.length,
      quotations,
    });
  } catch (error) {
    console.error("Get All Quotations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching quotations",
    });
  }
};

// Get logged-in customer's quotations
export const getMyQuotations = async (req, res) => {
  try {
    const quotations = await Quotation.find({
      customer: req.user._id,
    })
      .populate("enquiry")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: quotations.length,
      quotations,
    });
  } catch (error) {
    console.error("Get My Quotations Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching your quotations",
    });
  }
};

// Get single quotation by ID
export const getQuotationById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID",
      });
    }

    const quotation = await Quotation.findById(id)
      .populate("customer", "name email phone")
      .populate("createdBy", "name email")
      .populate("enquiry");

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Quotation fetched successfully",
      quotation,
    });
  } catch (error) {
    console.error("Get Quotation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching quotation",
    });
  }
};

// Update quotation
export const updateQuotation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID",
      });
    }

    const allowedFields = [
      "totalPrice",
      "costBreakdown",
      "itinerary",
      "inclusions",
      "exclusions",
      "validUntil",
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

    if (updates.totalPrice !== undefined) {
      if (
        typeof updates.totalPrice !== "number" ||
        !Number.isFinite(updates.totalPrice) ||
        updates.totalPrice < 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Total price must be a valid non-negative number",
        });
      }
    }

    if (updates.validUntil !== undefined) {
      const expiryDate = new Date(updates.validUntil);

      if (
        Number.isNaN(expiryDate.getTime()) ||
        expiryDate <= new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "Valid until date must be a future date",
        });
      }

      updates.validUntil = expiryDate;
    }

    const quotation = await Quotation.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Quotation updated successfully",
      quotation,
    });
  } catch (error) {
    console.error("Update Quotation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating quotation",
    });
  }
};

// Send quotation to customer
export const sendQuotation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID",
      });
    }

    const quotation = await Quotation.findById(id);

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    if (quotation.status !== "draft") {
      return res.status(400).json({
        success: false,
        message: "Only draft quotations can be sent",
      });
    }

    if (quotation.validUntil <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "Quotation has expired",
      });
    }

    quotation.status = "sent";
    await quotation.save();

    return res.status(200).json({
      success: true,
      message: "Quotation sent successfully",
      quotation,
    });
  } catch (error) {
    console.error("Send Quotation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while sending quotation",
    });
  }
};

// Customer accepts or rejects quotation
export const respondToQuotation = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID",
      });
    }

    if (!["accepted", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be accepted or rejected",
      });
    }

    const quotation = await Quotation.findOne({
      _id: id,
      customer: req.user._id,
    });

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    if (quotation.status !== "sent") {
      return res.status(400).json({
        success: false,
        message: "Only sent quotations can be accepted or rejected",
      });
    }

    if (quotation.validUntil <= new Date()) {
      quotation.status = "expired";
      await quotation.save();

      return res.status(400).json({
        success: false,
        message: "Quotation has expired",
      });
    }

    quotation.status = status;
    await quotation.save();

    return res.status(200).json({
      success: true,
      message: `Quotation ${status} successfully`,
      quotation,
    });
  } catch (error) {
    console.error("Respond to Quotation Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while responding to quotation",
    });
  }
};
