import mongoose from "mongoose";
import crypto from "crypto";

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // store only the HASH of the refresh token, never the raw token
    refreshTokenHash: {
      type: String,
      required: true,
      unique: true,
    },
    expiresAt: { type: Date, required: true },
    userAgent: { type: String, default: "" }, // optional: show "logged in devices"
    ip: { type: String, default: "" },
  },
  { timestamps: true },
);

// MongoDB automatically deletes the session after expiresAt
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// usage: Session.hashToken(refreshToken)
sessionSchema.statics.hashToken = function (token) {
  return crypto.createHash("sha256").update(token).digest("hex");
};

export default mongoose.model("Session", sessionSchema);
