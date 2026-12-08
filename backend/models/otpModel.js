import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export const OTP_MAX_ATTEMPTS = 5;

const otpSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    // which flow this OTP belongs to
    purpose: {
      type: String,
      enum: ["signup", "forgot-password"],
      required: true,
    },
    // bcrypt HASH of the OTP, never the plain code
    otpHash: {
      type: String,
      required: true,
    },
    // wrong tries so far; block after OTP_MAX_ATTEMPTS
    attempts: {
      type: Number,
      default: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// only ONE active OTP per email per purpose.
// "resend" = update the same document (upsert), see usage below.
otpSchema.index({ email: 1, purpose: 1 }, { unique: true });

// MongoDB automatically deletes the document after expiresAt
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// hash a plain OTP before saving:  await OTP.hashOTP(otp)
otpSchema.statics.hashOTP = function (otp) {
  return bcrypt.hash(otp, 10);
};

// compare a plain OTP with the stored hash:  await doc.compareOTP(otp)
otpSchema.methods.compareOTP = function (otp) {
  return bcrypt.compare(otp, this.otpHash);
};

otpSchema.methods.isExpired = function () {
  return this.expiresAt < new Date();
};

otpSchema.methods.isBlocked = function () {
  return this.attempts >= OTP_MAX_ATTEMPTS;
};

export default mongoose.model("OTP", otpSchema);