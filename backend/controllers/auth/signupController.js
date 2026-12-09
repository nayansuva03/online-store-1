import bcrypt from "bcryptjs";
import User from "../../models/userModel.js";
import { createSession } from "../../services/auth_Services/createSession.js";
import { issueOTP, checkOTP } from "../../services/otp_Services/otpService.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { ok, fail } from "../../utils/apiResponse.js";
import {
  isString,
  getBody,
  cleanEmail,
  isValidPassword,
} from "../../utils/authValidators.js";
import { OTP_REGEX } from "../../utils/authConstants.js";
import { toSafeUser } from "../../utils/toSafeUser.js";

export const get_singIn_details = asyncHandler(async (req, res) => {
  const body = getBody(req);
  const email = cleanEmail(body.email);
  const firstName = isString(body.firstName) ? body.firstName.trim() : "";
  const lastName = isString(body.lastName) ? body.lastName.trim() : "";

  if (!firstName || firstName.length > 50)
    return fail(res, 400, "Enter your first name (max 50 characters).");
  if (lastName.length > 50)
    return fail(res, 400, "Last name can be at most 50 characters.");
  if (!email) return fail(res, 400, "Enter a valid email address.");
  if (!isValidPassword(body.password))
    return fail(res, 400, "Password must be 8 to 72 characters long.");

  const existing = await User.findOne({ email });

  if (existing?.isVerified) {
    if (existing.authProviders.includes("local")) {
      return fail(
        res,
        409,
        "An account with this email already exists. Please log in.",
      );
    }
    return fail(
      res,
      409,
      "This email is registered with Google. Log in with Google, then create a password from your account settings.",
    );
  }

  const hashed = await bcrypt.hash(body.password, 10);

  if (existing) {
    // an earlier signup that was never verified: replace its details
    existing.firstName = firstName;
    existing.lastName = lastName;
    existing.password = hashed;
    existing.authProviders = ["local"];
    await existing.save();
  } else {
    await User.create({
      firstName,
      lastName,
      email,
      password: hashed,
      authProviders: ["local"],
    });
  }

  return ok(res, "Details saved. Please verify your email with the OTP.", {
    email,
  });
});

export const send_signIn_otp = asyncHandler(async (req, res) => {
  const email = cleanEmail(getBody(req).email);
  if (!email) return fail(res, 400, "Enter a valid email address.");

  const user = await User.findOne({ email });
  if (!user) return fail(res, 404, "Please fill the sign up form first.");
  if (user.isVerified)
    return fail(res, 409, "This email is already verified. Please log in.");

  const result = await issueOTP(email, "signup");
  if (!result.sent) {
    return fail(
      res,
      429,
      `Please wait ${result.retryAfter} seconds before requesting another OTP.`,
      {
        retryAfter: result.retryAfter,
      },
    );
  }
  return ok(res, "OTP sent to your email.");
});

export const resend_signIn_otp = send_signIn_otp;

export const save_signIn_details = asyncHandler(async (req, res) => {
  const body = getBody(req);
  const email = cleanEmail(body.email);
  if (!email || !isString(body.otp) || !OTP_REGEX.test(body.otp))
    return fail(res, 400, "Enter your email and the 6-digit OTP.");

  const user = await User.findOne({ email });
  if (!user) return fail(res, 404, "Please fill the sign up form first.");
  if (user.isVerified)
    return fail(res, 409, "This email is already verified. Please log in.");

  const result = await checkOTP(email, "signup", body.otp);
  if (!result.ok) return fail(res, result.status, result.message);

  user.isVerified = true;
  await user.save();
  await createSession(user, req, res);

  return ok(res, "Email verified. You are now logged in.", {
    user: toSafeUser(user),
  });
});
