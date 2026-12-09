import bcrypt from "bcryptjs";
import User from "../../models/userModel.js";
import { createSession } from "../../services/auth_Services/createSession.js";
import { clearAllSessions } from "../../services/auth_Services/clearSession.js";
import { verifyGoogleCredential } from "../../services/auth_Services/googleVerify.js";
import { issueOTP, checkOTP } from "../../services/otp_Services/otpService.js";
import { asyncHandler as handle } from "../../utils/asyncHandler.js";
import { ok, fail } from "../../utils/apiResponse.js";
import {
  isString,
  getBody,
  cleanEmail,
  isValidPassword,
} from "../../utils/authValidators.js";
import { OTP_REGEX } from "../../utils/authConstants.js";
import { toSafeUser } from "../../utils/toSafeUser.js";

export const send_otp_for_forgotPassword_and_verify = handle(
  async (req, res) => {
    const email = cleanEmail(getBody(req).email);
    if (!email) return fail(res, 400, "Enter a valid email address.");

    const user = await User.findOne({ email });
    if (user) await issueOTP(email, "forgot-password");

    return ok(
      res,
      "If an account exists for this email, an OTP has been sent.",
    );
  },
);

export const resend_otp_for_forgotPassword_and_verify =
  send_otp_for_forgotPassword_and_verify;

export const update_password_for_forgotten_password_users = handle(
  async (req, res) => {
    const body = getBody(req);
    const email = cleanEmail(body.email);
    if (!email || !isString(body.otp) || !OTP_REGEX.test(body.otp))
      return fail(res, 400, "Enter your email and the 6-digit OTP.");
    // checked BEFORE the OTP is used, so a weak password does not waste the OTP
    if (!isValidPassword(body.newPassword))
      return fail(res, 400, "Password must be 8 to 72 characters long.");

    const user = await User.findOne({ email });
    if (!user)
      return fail(
        res,
        400,
        "OTP expired or not found. Please request a new one.",
      );

    const result = await checkOTP(email, "forgot-password", body.otp);
    if (!result.ok) return fail(res, result.status, result.message);

    user.password = await bcrypt.hash(body.newPassword, 10);
    if (!user.authProviders.includes("local")) user.authProviders.push("local");
    user.isVerified = true; // the OTP proved they own this email
    await user.save();

    await clearAllSessions(user._id); // log out every device
    return ok(res, "Password updated. Please log in with your new password.");
  },
);

export const update_password_for_known_password_users = handle(
  async (req, res) => {
    const body = getBody(req);
    if (!isString(body.currentPassword) || !body.currentPassword)
      return fail(res, 400, "Enter your current password.");
    if (!isValidPassword(body.newPassword))
      return fail(res, 400, "New password must be 8 to 72 characters long.");

    const user = await User.findById(req.user.id).select("+password");
    if (!user) return fail(res, 401, "Account not found. Please log in again.");
    if (!user.password)
      return fail(
        res,
        400,
        "This account has no password yet. Create one first.",
      );

    if (
      body.currentPassword.length > 72 ||
      !(await bcrypt.compare(body.currentPassword, user.password))
    ) {
      return fail(res, 401, "Current password is incorrect.");
    }
    if (body.currentPassword === body.newPassword)
      return fail(
        res,
        400,
        "New password must be different from the current one.",
      );

    user.password = await bcrypt.hash(body.newPassword, 10);
    await user.save();

    // log out every device, then keep THIS device logged in with a fresh session
    await clearAllSessions(user._id);
    await createSession(user, req, res);

    return ok(res, "Password updated. Other devices have been logged out.");
  },
);

export const create_password_for_googleid_users = handle(async (req, res) => {
  const body = getBody(req);
  if (!isValidPassword(body.newPassword))
    return fail(res, 400, "Password must be 8 to 72 characters long.");

  const user = await User.findById(req.user.id);
  if (!user) return fail(res, 401, "Account not found. Please log in again.");
  if (user.authProviders.includes("local"))
    return fail(
      res,
      400,
      "Your account already has a password. Use update password instead.",
    );
  if (!user.googleId)
    return fail(res, 400, "No Google account is linked to this account.");

  const g = await verifyGoogleCredential(body.googleCredential);
  if (!g || g.sub !== user.googleId)
    return fail(
      res,
      401,
      "Google confirmation failed. Please sign in with Google again and retry.",
    );

  user.password = await bcrypt.hash(body.newPassword, 10);
  user.authProviders.push("local");
  await user.save();

  return ok(
    res,
    "Password created. You can now log in with email and password too.",
    {
      user: toSafeUser(user),
    },
  );
});
