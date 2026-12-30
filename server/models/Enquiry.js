import mongoose from "mongoose";

const enquirySchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
    },

    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },

    endDate: {
      type: Date,
      required: [true, "End date is required"],
    },

    travellers: {
      type: Number,
      required: true,
      min: 1,
    },

    budget: {
      type: Number,
      min: 0,
    },

    preferences: {
      type: [String],
      default: [],
    },

    specialRequests: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "contacted",
        "quoted",
        "accepted",
        "rejected",
        "cancelled",
      ],
      default: "pending",
    },
  },
  { timestamps: true }
);

const Enquiry =
  mongoose.models.Enquiry ||
  mongoose.model("Enquiry", enquirySchema);

export default Enquiry;
