import mongoose from "mongoose";
import Enquiry from "../models/Enquiry.js";

// SUBMIT CUSTOMIZED TRIP ENQUIRY (CUSTOMER)
export const createEnquiry = async (req, res) => {
  try {
    const {
      destination,
      startDate,
      endDate,
      travellers,
      budget,
      preferences,
      specialRequests,
    } = req.body;

    if (
      !destination ||
      !startDate ||
      !endDate ||
      travellers === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Destination, dates and number of travellers are required",
      });
    }

    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);

    if (
      Number.isNaN(parsedStartDate.getTime()) ||
      Number.isNaN(parsedEndDate.getTime())
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide valid travel dates",
      });
    }

    if (parsedEndDate <= parsedStartDate) {
      return res.status(400).json({
        success: false,
        message: "End date must be after start date",
      });
    }

    if (!Number.isInteger(Number(travellers)) || Number(travellers) < 1) {
      return res.status(400).json({
        success: false,
        message: "Number of travellers must be at least 1",
      });
    }

    if (
      budget !== undefined &&
      budget !== null &&
      (budget === "" || !Number.isFinite(Number(budget)) || Number(budget) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid budget",
      });
    }

    const enquiry = await Enquiry.create({
      customer: req.user._id,
      destination,
      startDate: parsedStartDate,
      endDate: parsedEndDate,
      travellers: Number(travellers),
      budget: budget === undefined || budget === null || budget === ""
        ? undefined
        : Number(budget),
      preferences,
      specialRequests,
    });

    return res.status(201).json({
      success: true,
      message: "Customized trip enquiry submitted successfully",
      enquiry,
    });
  } catch (error) {
    console.error("Create Enquiry Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while submitting enquiry",
    });
  }
};

// GET ALL ENQUIRIES (ADMIN / STAFF)
export const getAllEnquiries = async (req, res) => {
  try {
    const enquiries = await Enquiry.find()
      .populate("customer", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: enquiries.length,
      enquiries,
    });
  } catch (error) {
    console.error("Get All Enquiries Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching enquiries",
    });
  }
};

// GET SINGLE ENQUIRY BY ID (ADMIN / STAFF)
export const getEnquiryById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID",
      });
    }

    const enquiry = await Enquiry.findById(id)
      .populate("customer", "name email phone");

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry fetched successfully",
      enquiry,
    });
  } catch (error) {
    console.error("Get Enquiry Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching enquiry",
    });
  }
};

// Update enquiry status
export const updateEnquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "contacted",
      "quoted",
      "accepted",
      "rejected",
      "cancelled",
    ];

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry status",
      });
    }

    const enquiry = await Enquiry.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate("customer", "name email phone");

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry status updated successfully",
      enquiry,
    });
  } catch (error) {
    console.error("Update Enquiry Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating enquiry status",
    });
  }
};

// Delete an enquiry
export const deleteEnquiry = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry ID",
      });
    }

    const enquiry = await Enquiry.findByIdAndDelete(id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Enquiry not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Enquiry deleted successfully",
    });
  } catch (error) {
    console.error("Delete Enquiry Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while deleting enquiry",
    });
  }
};
