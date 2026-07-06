import mongoose from "mongoose";

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    plan: {
      type: String,
      enum: ["free", "pro", "enterprise"],
      default: "free"
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Organization", organizationSchema);