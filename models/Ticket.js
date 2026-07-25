import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true },

    description: { type: String, required: true, trim: true },

    status: {
      type: String,
      enum: ["open", "in-progress", "closed"],
      default: "open",
    },

    resolution: {
      type: String,
      default: "",
      trim: true,
    },

    resolvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    resolvedAt: {
      type: Date,
      default: null,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Organization",
      required: true,
    },

    reopenCount: {
      type: Number,
      default: 0,
    },

    lastStatusChange: {
      type: Date,
      default: Date.now,
    },

    aiMeta: {
      category: {
        type: String,
        default: "Other",
      },

      sentiment: {
        type: String,
        enum: ["positive", "neutral", "angry"],
        default: "neutral",
      },

      urgencyScore: {
        type: Number,
        min: 0,
        max: 100,
        default: 50,
      },

      confidence: {
        type: Number,
        min: 0,
        max: 1,
        default: 0.5,
      },

      reason: {
        type: String,
        default: "",
      },
    },
  },
  { timestamps: true },
);

ticketSchema.index({ organizationId: 1, status: 1 });

ticketSchema.index({ organizationId: 1, createdBy: 1 });

ticketSchema.index({ organizationId: 1, assignedTo: 1,});

export default mongoose.model("Ticket", ticketSchema);
