
import dns from "node:dns";

dns.setServers(["8.8.8.8", "8.8.4.4"]);

import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/user.js";

dotenv.config();

const createAdmin = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });

    console.log("MongoDB connected!");

    const email = "shridharnaikmirjan1@gmail.com";

    const user = await User.findOne({ email });

    if (!user) {
      console.log("User not found. Register this account first.");
      return;
    }

    if (user.role === "admin") {
      console.log("This account is already an admin.");
      return;
    }

    user.role = "admin";
    await user.save();

    console.log("Admin role assigned successfully!");
    console.log("Admin email:", user.email);

  } catch (error) {
    console.error("Admin setup error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

createAdmin();
