import mongoose from "mongoose";

const connectDB = async () => {
  try {
    console.log("Connecting to MongoDB...");

    const connection = await mongoose.connect(
      process.env.MONGODB_URI,
      { serverSelectionTimeoutMS: 10000 }
    );

    console.log(`MongoDB Connected: ${connection.connection.host}`);
  } catch (error) {
  console.error("MongoDB Connection Failed:", error.message);

  if (error.reason?.servers) {
    for (const [server, details] of error.reason.servers) {
      console.log("Server:", server);
      console.log("Server error:", details.error?.message);
    }
  }

  process.exit(1);
}
};

export default connectDB;