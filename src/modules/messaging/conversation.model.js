import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    mother: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    healthcareWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "HealthcareWorker",
      required: true
    },

    lastMessage: {
      type: String,
      trim: true,
      default: ""
    },

    lastMessageAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// One conversation per mother and healthcare worker
conversationSchema.index(
  { mother: 1, healthcareWorker: 1 },
  { unique: true }
);

const Conversation = mongoose.model(
  "Conversation",
  conversationSchema
);

export default Conversation;