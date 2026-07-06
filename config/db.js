import dns from "dns";
import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined in environment variables.");
    }

    if (process.env.MONGODB_URI.startsWith("mongodb+srv://")) {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
      console.log("Using public DNS servers for MongoDB Atlas SRV resolution.");
    }


    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      autoIndex: false,
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(error); // Print the full error
    process.exit(1);
  }
};