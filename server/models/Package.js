
import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Package title is required"],
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Package description is required"],
    },

    destination: {
      type: String,
      required: [true, "Destination is required"],
      trim: true,
    },

    duration: {
      days: {
        type: Number,
        required: true,
        min: 1,
      },
      nights: {
        type: Number,
        required: true,
        min: 0,
      },
    },

    price: {
      type: Number,
      required: [true, "Package price is required"],
      min: 0,
    },

    maxGroupSize: {
      type: Number,
      default: 10,
      min: 1,
    },

    inclusions: [String],

    exclusions: [String],

    itinerary: [
      {
        day: {
          type: Number,
          required: true,
        },
        title: {
          type: String,
          required: true,
        },
        description: {
          type: String,
          required: true,
        },
      },
    ],

    // Cloudinary images
    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          required: true,
        },
      },
    ],

    category: {
      type: String,
      enum: [
        "adventure",
        "family",
        "honeymoon",
        "pilgrimage",
        "leisure",
      ],
      default: "leisure",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

const Package =
  mongoose.models.Package ||
  mongoose.model("Package", packageSchema);

export default Package;
