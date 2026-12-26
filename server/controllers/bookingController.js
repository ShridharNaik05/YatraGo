import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

import Booking from "../models/Booking.js";
import Quotation from "../models/Quotation.js";
import Enquiry from "../models/Enquiry.js";

// Create booking from accepted quotation
export const createBooking = async (req, res) => {
  try {
    const { quotationId } = req.body;

    // Validate quotation ID
    if (!mongoose.isValidObjectId(quotationId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid quotation ID",
      });
    }

    // Find quotation belonging to logged-in customer
    const quotation = await Quotation.findOne({
      _id: quotationId,
      customer: req.user._id,
    });

    if (!quotation) {
      return res.status(404).json({
        success: false,
        message: "Quotation not found",
      });
    }

    // Only accepted quotations can create bookings
    if (quotation.status !== "accepted") {
      return res.status(400).json({
        success: false,
        message: "Only accepted quotations can create bookings",
      });
    }

    // Check quotation expiry
    if (quotation.validUntil <= new Date()) {
      quotation.status = "expired";
      await quotation.save();

      return res.status(400).json({
        success: false,
        message: "Quotation has expired",
      });
    }

    // Prevent duplicate bookings
    const existingBooking = await Booking.findOne({
      quotation: quotation._id,
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: "Booking already exists for this quotation",
        booking: existingBooking,
      });
    }

    // Find original enquiry
    const enquiry = await Enquiry.findOne({
      _id: quotation.enquiry,
      customer: req.user._id,
    });

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Related enquiry not found",
      });
    }

    // Generate unique booking reference
    const bookingReference =
      `YTG-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

    // Create booking
    const booking = await Booking.create({
      bookingReference,
      quotation: quotation._id,
      customer: req.user._id,
      enquiry: enquiry._id,
      destination: enquiry.destination,
      startDate: enquiry.startDate,
      endDate: enquiry.endDate,
      travellers: enquiry.travellers,
      totalAmount: quotation.totalPrice,
      status: "pending",
    });

    // Synchronize enquiry status
    enquiry.status = "accepted";
    await enquiry.save();

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking,
    });
  } catch (error) {
    // Handle duplicate booking caused by simultaneous requests
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Booking already exists for this quotation",
      });
    }

    console.error("Create Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while creating booking",
    });
  }
};

// Get all bookings (Admin / Staff)
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("customer", "name email phone")
      .populate("quotation")
      .populate("enquiry")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get All Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching bookings",
    });
  }
};

// Get a single booking by ID
export const getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findById(id)
      .populate("customer", "name email phone")
      .populate("quotation")
      .populate("enquiry");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    return res.status(200).json({
      success: true,
      booking,
    });
  } catch (error) {
    console.error("Get Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching booking",
    });
  }
};

// Get bookings of logged-in customer
export const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      customer: req.user._id,
    })
      .populate("quotation")
      .populate("enquiry")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      bookings,
    });
  } catch (error) {
    console.error("Get My Bookings Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while fetching your bookings",
    });
  }
};

// Update booking status (Admin and Staff)
export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "confirmed",
      "cancelled",
      "completed",
    ];

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const allowedTransitions = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["cancelled", "completed"],
      cancelled: [],
      completed: [],
    };

    if (!allowedTransitions[booking.status].includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change booking status from ${booking.status} to ${status}`,
      });
    }

    booking.status = status;
    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking status updated successfully",
      booking,
    });
  } catch (error) {
    console.error("Update Booking Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while updating booking status",
    });
  }
};

// Customer cancels their own booking
export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellationReason } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking ID",
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      customer: req.user._id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    if (!["pending", "confirmed"].includes(booking.status)) {
      return res.status(400).json({
        success: false,
        message: "This booking cannot be cancelled",
      });
    }

    booking.status = "cancelled";
    booking.cancellationReason =
      cancellationReason?.trim() || "No reason provided";

    await booking.save();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    console.error("Cancel Booking Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error while cancelling booking",
    });
  }
};
