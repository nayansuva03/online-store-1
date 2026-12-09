import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import "dotenv/config";
import cloudinary from "../configs/cloudinary.js";

import User from "../models/userModel.js";
import Session from "../models/sessionModel.js";
import generateAccessToken from "../services/auth_Services/generateAccessToken.js";
import verifyRefreshToken from "../services/auth_Services/verifyRefreshToken.js";
import { createSession } from "../services/auth_Services/createSession.js";
import { clearSession, clearAllSessions } from "../services/auth_Services/clearSession.js";
import { accessCookieOptions } from "../services/auth_Services/cookieOptions.js";
import { issueOTP, checkOTP } from "../services/otp_Services/otpService.js";

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const OTP_REGEX = /^\d{6}$/;
// used so a wrong email takes as long as a wrong password (hides which emails exist)
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 10);

const isString = (v) => typeof v === "string";
const getBody = (req) => (req.body && typeof req.body === "object" ? req.body : {});

// returns a clean lowercase email, or null if it is not a valid email string
const cleanEmail = (v) => {
  if (!isString(v)) return null;
  const email = v.trim().toLowerCase();
  return email.length <= 254 && EMAIL_REGEX.test(email) ? email : null;
};

// bcrypt only uses the first 72 bytes, so we cap the length at 72
const isValidPassword = (p) => isString(p) && p.length >= 8 && p.length <= 72;

const ok = (res, message, extra = {}) =>
  res.status(200).json({ success: true, message, ...extra });

const fail = (res, status, message, extra = {}) =>
  res.status(status).json({ success: false, message, ...extra });

// the only user fields the frontend ever receives (never the password)
const toSafeUser = (u) => ({
  id: u._id,
  firstName: u.firstName,
  lastName: u.lastName,
  email: u.email,
  phoneNo: u.phoneNo,
  role: u.role,
  isVerified: u.isVerified,
  authProviders: u.authProviders,
  hasPassword: u.authProviders.includes("local"),
  hasGoogle: u.authProviders.includes("google"),
  profilePicPublicId: u.profilePicPublicId,
  profilePicUrl: u.profilePicUrl,
});

// wraps every controller so an unexpected error becomes a clean JSON response
const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err?.code === 11000) {
      return fail(res, 409, "This account already exists.");
    }
    console.error("[authController]", err);
    return fail(res, 500, "Something went wrong. Please try again.");
  }
};

// verifies the ID token ("credential") that the Google button gives the frontend
const verifyGoogleCredential = async (credential) => {
  if (!isString(credential) || !credential) return null;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    return ticket.getPayload();
  } catch {
    return null;
  }
};

/* ------------------------------------------------------------------ */
/* SIGN UP (email + password, verified with an email OTP)              */
/* Frontend order: /signin -> /signin/send-otp -> /signin/save         */
/* ------------------------------------------------------------------ */

//get signIn details from frontend and save it to Database.
export const get_singIn_details = handle(async (req, res) => {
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
      return fail(res, 409, "An account with this email already exists. Please log in.");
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

  return ok(res, "Details saved. Please verify your email with the OTP.", { email });
});

// sends (or re-sends) the signup OTP, with a 60 second cooldown
export const send_signIn_otp = handle(async (req, res) => {
  const email = cleanEmail(getBody(req).email);
  if (!email) return fail(res, 400, "Enter a valid email address.");

  const user = await User.findOne({ email });
  if (!user) return fail(res, 404, "Please fill the sign up form first.");
  if (user.isVerified)
    return fail(res, 409, "This email is already verified. Please log in.");

  const result = await issueOTP(email, "signup");
  if (!result.sent) {
    return fail(res, 429, `Please wait ${result.retryAfter} seconds before requesting another OTP.`, {
      retryAfter: result.retryAfter,
    });
  }
  return ok(res, "OTP sent to your email.");
});
export const resend_signIn_otp = send_signIn_otp; // same logic, same cooldown

// checks the OTP, marks the email as verified and logs the user in
export const save_signIn_details = handle(async (req, res) => {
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

  return ok(res, "Email verified. You are now logged in.", { user: toSafeUser(user) });
});

/* ------------------------------------------------------------------ */
/* LOGIN                                                               */
/* ------------------------------------------------------------------ */

//get logIn details from frontend and verify it.
export const get_logIn_details_verify = handle(async (req, res) => {
  const body = getBody(req);
  const email = cleanEmail(body.email);
  if (!email || !isString(body.password) || !body.password)
    return fail(res, 400, "Email and password are required.");

  const user = await User.findOne({ email }).select("+password");

  // always run bcrypt, even if the user does not exist (same response time)
  const passwordMatches =
    body.password.length <= 72 &&
    (await bcrypt.compare(body.password, user?.password || DUMMY_HASH));

  if (user && !user.password && user.authProviders.includes("google")) {
    return fail(
      res,
      400,
      "This account uses Google login. Log in with Google, or use Forgot password to create a password.",
    );
  }
  if (!user || !user.password || !passwordMatches) {
    return fail(res, 401, "Invalid email or password.");
  }
  if (!user.isVerified) {
    return fail(res, 403, "Please verify your email first.", {
      needsVerification: true,
      email,
    });
  }

  await createSession(user, req, res);
  return ok(res, "Logged in successfully.", { user: toSafeUser(user) });
});

// Google login / signup in one step. The frontend sends the Google "credential".
export const google_login = handle(async (req, res) => {
  const g = await verifyGoogleCredential(getBody(req).credential);
  if (!g || !g.email)
    return fail(res, 401, "Google sign-in failed. Please try again.");
  if (!g.email_verified)
    return fail(res, 400, "Your Google email is not verified.");

  const email = g.email.toLowerCase();
  let user = await User.findOne({ googleId: g.sub });

  if (!user) {
    user = await User.findOne({ email });

    if (user) {
      if (user.googleId && user.googleId !== g.sub) {
        return fail(
          res,
          409,
          "This email is linked to a different Google account.",
        );
      }
      if (!user.isVerified) {
        // Someone started a signup with this email but never proved they own it.
        // Google just proved it, so Google takes over and the unproven password is deleted.
        await User.updateOne(
          { _id: user._id },
          {
            $set: {
              googleId: g.sub,
              isVerified: true,
              authProviders: ["google"],
            },
            $unset: { password: 1 },
          },
        );
        user = await User.findById(user._id);
      } else {
        // verified account with the same email: link Google to it
        user.googleId = g.sub;
        if (!user.authProviders.includes("google"))
          user.authProviders.push("google");
        await user.save();
      }
    } else {
      user = await User.create({
        firstName: g.given_name || g.name || "User",
        lastName: g.family_name || "",
        email,
        googleId: g.sub,
        isVerified: true,
        authProviders: ["google"],
      });
    }
  }

  // No profile picture yet: copy the Google avatar into our Cloudinary.
  // A failed upload must never block the login, so errors are only logged.
  if (g.picture && !user.profilePicPublicId) {
    try {
      const up = await cloudinary.uploader.upload(g.picture, {
        folder: "avatars",
      });
      user.profilePicPublicId = up.public_id;
      await user.save();
    } catch (err) {
      console.error("[google avatar]", err.message);
    }
  }

  await createSession(user, req, res);
  return ok(res, "Logged in with Google.", { user: toSafeUser(user) });
});

/* ------------------------------------------------------------------ */
/* FORGOT PASSWORD                                                     */
/* Frontend order: /forgot-password/send-otp -> /forgot-password/reset */
/* ------------------------------------------------------------------ */

// sends the reset OTP. The reply is the same whether or not the email has an
// account, so nobody can use this to find out who is registered.
export const send_otp_for_forgotPassword_and_verify = handle(async (req, res) => {
  const email = cleanEmail(getBody(req).email);
  if (!email) return fail(res, 400, "Enter a valid email address.");

  const user = await User.findOne({ email });
  if (user) await issueOTP(email, "forgot-password");

  return ok(res, "If an account exists for this email, an OTP has been sent.");
});
export const resend_otp_for_forgotPassword_and_verify =
  send_otp_for_forgotPassword_and_verify;

// verifies the OTP and sets the new password in ONE request
export const update_password_for_forgotten_password_users = handle(async (req, res) => {
  const body = getBody(req);
  const email = cleanEmail(body.email);
  if (!email || !isString(body.otp) || !OTP_REGEX.test(body.otp))
    return fail(res, 400, "Enter your email and the 6-digit OTP.");
  // checked BEFORE the OTP is used, so a weak password does not waste the OTP
  if (!isValidPassword(body.newPassword))
    return fail(res, 400, "Password must be 8 to 72 characters long.");

  const user = await User.findOne({ email });
  if (!user) return fail(res, 400, "OTP expired or not found. Please request a new one.");

  const result = await checkOTP(email, "forgot-password", body.otp);
  if (!result.ok) return fail(res, result.status, result.message);

  user.password = await bcrypt.hash(body.newPassword, 10);
  if (!user.authProviders.includes("local")) user.authProviders.push("local");
  user.isVerified = true; // the OTP proved they own this email
  await user.save();

  await clearAllSessions(user._id); // log out every device
  return ok(res, "Password updated. Please log in with your new password.");
});

/* ------------------------------------------------------------------ */
/* TOKENS AND CURRENT USER                                             */
/* ------------------------------------------------------------------ */

//Getting the refresh token from the HTTP-only cookie and verify it.
export const refresh_access_token = handle(async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!isString(token) || !token) return fail(res, 401, "Please log in.");

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    await clearSession(req, res);
    return fail(res, 401, "Session expired. Please log in again.");
  }

  const session = await Session.findOne({
    refreshTokenHash: Session.hashToken(token),
    userId: payload.id,
  });
  if (!session || session.expiresAt < new Date()) {
    await clearSession(req, res);
    return fail(res, 401, "Session expired. Please log in again.");
  }

  const user = await User.findById(payload.id);
  if (!user) {
    await clearSession(req, res);
    return fail(res, 401, "Account not found. Please log in again.");
  }

  // new access token is built from the database, so role changes apply here
  res.cookie("accessToken", generateAccessToken(user), accessCookieOptions);
  return ok(res, "Token refreshed.", { user: toSafeUser(user) });
});

//once user signIn or logIn share details with frontend and make him logIn
export const get_user_details = handle(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return fail(res, 401, "Account not found. Please log in again.");
  return ok(res, "User details.", { user: toSafeUser(user) });
});

/* ------------------------------------------------------------------ */
/* USE PASSWORD AND GOOGLE ON THE SAME ACCOUNT                         */
/* Both need re-authentication, so a stolen session alone can't add    */
/* a new way to log in.                                                */
/* ------------------------------------------------------------------ */

// Google user adds a password. Must send a fresh Google credential as proof.
export const create_password_for_googleid_users = handle(async (req, res) => {
  const body = getBody(req);
  if (!isValidPassword(body.newPassword))
    return fail(res, 400, "Password must be 8 to 72 characters long.");

  const user = await User.findById(req.user.id);
  if (!user) return fail(res, 401, "Account not found. Please log in again.");
  if (user.authProviders.includes("local"))
    return fail(res, 400, "Your account already has a password. Use update password instead.");
  if (!user.googleId)
    return fail(res, 400, "No Google account is linked to this account.");

  const g = await verifyGoogleCredential(body.googleCredential);
  if (!g || g.sub !== user.googleId)
    return fail(res, 401, "Google confirmation failed. Please sign in with Google again and retry.");

  user.password = await bcrypt.hash(body.newPassword, 10);
  user.authProviders.push("local");
  await user.save();

  return ok(res, "Password created. You can now log in with email and password too.", {
    user: toSafeUser(user),
  });
});

// Password user links a Google account. Must send current password + Google credential.
export const link_googleid_for_password_users = handle(async (req, res) => {
  const body = getBody(req);

  const user = await User.findById(req.user.id).select("+password");
  if (!user) return fail(res, 401, "Account not found. Please log in again.");
  if (user.googleId)
    return fail(res, 400, "A Google account is already linked to this account.");
  if (!user.password)
    return fail(res, 400, "Create a password first.");

  if (
    !isString(body.currentPassword) ||
    body.currentPassword.length > 72 ||
    !(await bcrypt.compare(body.currentPassword, user.password))
  ) {
    return fail(res, 401, "Current password is incorrect.");
  }

  const g = await verifyGoogleCredential(body.googleCredential);
  if (!g) return fail(res, 401, "Google verification failed. Please try again.");
  if (!g.email_verified) return fail(res, 400, "That Google email is not verified.");

  const taken = await User.findOne({ googleId: g.sub });
  if (taken)
    return fail(res, 409, "This Google account is already linked to another account.");

  user.googleId = g.sub;
  if (!user.authProviders.includes("google")) user.authProviders.push("google");
  if (!user.profilePicUrl && g.picture) user.profilePicUrl = g.picture;
  await user.save();

  return ok(res, "Google account linked.", { user: toSafeUser(user) });
});

/* ------------------------------------------------------------------ */
/* UPDATE ACCOUNT (user is logged in)                                  */
/* ------------------------------------------------------------------ */

export const update_password_for_known_password_users = handle(async (req, res) => {
  const body = getBody(req);
  if (!isString(body.currentPassword) || !body.currentPassword)
    return fail(res, 400, "Enter your current password.");
  if (!isValidPassword(body.newPassword))
    return fail(res, 400, "New password must be 8 to 72 characters long.");

  const user = await User.findById(req.user.id).select("+password");
  if (!user) return fail(res, 401, "Account not found. Please log in again.");
  if (!user.password)
    return fail(res, 400, "This account has no password yet. Create one first.");

  if (
    body.currentPassword.length > 72 ||
    !(await bcrypt.compare(body.currentPassword, user.password))
  ) {
    return fail(res, 401, "Current password is incorrect.");
  }
  if (body.currentPassword === body.newPassword)
    return fail(res, 400, "New password must be different from the current one.");

  user.password = await bcrypt.hash(body.newPassword, 10);
  await user.save();

  // log out every device, then keep THIS device logged in with a fresh session
  await clearAllSessions(user._id);
  await createSession(user, req, res);

  return ok(res, "Password updated. Other devices have been logged out.");
});

// only these fields can be changed here (never email, role or password)
export const update_user_details = handle(async (req, res) => {
  const body = getBody(req);
  const updates = {};

  if (body.firstName !== undefined) {
    const v = isString(body.firstName) ? body.firstName.trim() : "";
    if (!v || v.length > 50)
      return fail(res, 400, "First name is required (max 50 characters).");
    updates.firstName = v;
  }
  if (body.lastName !== undefined) {
    const v = isString(body.lastName) ? body.lastName.trim() : null;
    if (v === null || v.length > 50)
      return fail(res, 400, "Last name can be at most 50 characters.");
    updates.lastName = v;
  }
  if (body.phoneNo !== undefined) {
    const v = isString(body.phoneNo) ? body.phoneNo.trim() : null;
    if (v === null || (v !== "" && !PHONE_REGEX.test(v)))
      return fail(res, 400, "Enter a valid 10-digit mobile number.");
    updates.phoneNo = v;
  }

  if (Object.keys(updates).length === 0)
    return fail(res, 400, "Nothing to update.");

  const user = await User.findById(req.user.id);
  if (!user) return fail(res, 401, "Account not found. Please log in again.");

  Object.assign(user, updates);
  await user.save();

  return ok(res, "Details updated.", { user: toSafeUser(user) });
});

/* ------------------------------------------------------------------ */
/* LOGOUT                                                              */
/* ------------------------------------------------------------------ */

//log the user out and delete the session and both cookies.
export const logOut_user = handle(async (req, res) => {
  await clearSession(req, res);
  return ok(res, "Logged out.");
});
