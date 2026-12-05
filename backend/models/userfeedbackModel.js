import mongoose from "mongoose";

const feedbackSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      default: "",
    },

    email: {
      type: String,
      default: "",
    },

    message: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    messageId: {
      type: String,
      default: "",
unique: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Feedback = mongoose.model("Feedback", feedbackSchema);
