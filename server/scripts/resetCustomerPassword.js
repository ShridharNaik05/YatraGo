import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../models/user.js";

dotenv.config();

const resetPassword = async () => {
  const newPassword = process.env.CUSTOMER_RESET_PASSWORD;

  try {
    if (!newPassword || newPassword.length < 8) {
      throw new Error(
        "Set CUSTOMER_RESET_PASSWORD to a value at least 8 characters long."
      );
    }

    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOne({
      email: "customer@yatrago.com",
    });

    if (!user) {
      console.log("Customer account not found.");
      return;
    }

    user.password = newPassword;
    user.role = "customer";
    await user.save();

    console.log("Customer password reset successfully.");
    console.log("Email: customer@yatrago.com");
  } catch (error) {
    console.error("Password reset error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

resetPassword();
