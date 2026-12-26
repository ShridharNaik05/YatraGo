import mongoose from "mongoose";

const quotationSchema = new mongoose.Schema(
  {
    enquiry: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Enquiry",
      required: true,
      unique: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    costBreakdown: [
      {
        item: {
          type: String,
          required: true,
        },
        amount: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],

    itinerary: [
      {
        day: Number,
        title: String,
        description: String,
      },
    ],

    inclusions: [String],
    exclusions: [String],

    validUntil: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["draft", "sent", "accepted", "rejected", "expired"],
      default: "draft",
    },
  },
  { timestamps: true }
);

const Quotation =
  mongoose.models.Quotation ||
  mongoose.model("Quotation", quotationSchema);

export default Quotation;
