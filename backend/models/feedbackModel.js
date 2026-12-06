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
      sparse: true,
      unique: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Feedback", feedbackSchema);
