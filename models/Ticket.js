import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "in-progress", "closed"],
      default: "open"
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true
    }, 
aiMeta: {
    category: {
        type: String,
        default: "Other"
    },

    sentiment: {
        type: String,
        enum: ["positive", "neutral", "angry"],
        default: "neutral"
    },

    urgencyScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 50
    },

    confidence: {
        type: Number,
        min: 0,
        max: 1,
        default: 0.5
    },

    reason: {
        type: String,
        default: ""
    }
}
},
  { timestamps: true }
);

ticketSchema.index({ organizationId: 1, createdBy: 1 });

export default mongoose.model("Ticket", ticketSchema);