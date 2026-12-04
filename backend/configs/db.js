import mongoose from "mongoose";
import "dotenv/config"

const connectDB = async () => {
  try {
await mongoose.connect(process.env.MONGODB_URL, {
  dbName: process.env.DB_NAME,
});

    console.log("✅ MongoDB Connected");
  } catch (error) {
    console.error("MongoDB Error:", error.message);
    process.exit(1);
  }
};

export default connectDB;
