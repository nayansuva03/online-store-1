import OTP from "../../models/otpModel.js";
import { generateOTP } from "./generateOTP.js";
import { verifyEmail } from "../email_Services/verificationEmail.js";

const OTP_TTL_MS = 5 * 60 * 1000; // OTP valid for 5 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // wait 60s between OTP emails

// Creates (or replaces) the OTP for this email + purpose and emails it.
// Returns { sent: true } or { sent: false, retryAfter: seconds }.
export const issueOTP = async (email, purpose) => {
  const existing = await OTP.findOne({ email, purpose });
  if (existing) {
    const waitMs =
      RESEND_COOLDOWN_MS - (Date.now() - existing.updatedAt.getTime());
    if (waitMs > 0) return { sent: false, retryAfter: Math.ceil(waitMs / 1000) };
  }

  const otp = generateOTP();
  await OTP.findOneAndUpdate(
    { email, purpose },
    {
      otpHash: await OTP.hashOTP(otp),
      attempts: 0,
      verified: false,
      expiresAt: new Date(Date.now() + OTP_TTL_MS),
    },
    { upsert: true },
  );

  try {
    await verifyEmail(email, otp, purpose);
  } catch (err) {
    // email failed: remove the OTP so the user can retry immediately
    await OTP.deleteOne({ email, purpose });
    throw err;
  }
  return { sent: true };
};

// Checks the OTP. On success the OTP is deleted (it works only once).
// Returns { ok: true } or { ok: false, status, message }.
export const checkOTP = async (email, purpose, otp) => {
  const record = await OTP.findOne({ email, purpose });

  if (!record || record.isExpired()) {
    return {
      ok: false,
      status: 400,
      message: "OTP expired or not found. Please request a new one.",
    };
  }
  if (record.isBlocked()) {
    return {
      ok: false,
      status: 429,
      message: "Too many wrong attempts. Please request a new OTP.",
    };
  }
  if (!(await record.compareOTP(otp))) {
    await OTP.updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
    return { ok: false, status: 400, message: "Invalid OTP." };
  }

  await OTP.deleteOne({ _id: record._id });
  return { ok: true };
};
