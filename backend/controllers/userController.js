import { User } from "../models/userModel.js";
import OTP from "../models/otpModel.js";
import bcrypt from "bcryptjs";
import { verifyEmail } from "../services/Email Services/verificatation Email.js";
import { generateOTP } from "../services/otp Services/generateOTP.js";
import jwt from "jsonwebtoken";
import { session } from "../models/sessionModel.js";

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds

const issueOTP = async (email) => {
  const user = await User.findOne({ email });
  if (!user) {
    return {
      ok: false,
      status: 404,
      message: "User not found. Register first.",
    };
  }
  if (user.isVerified) {
    return { ok: false, status: 400, message: "Email already verified." };
  }

  // cooldown: block if an OTP was created less than 60s ago
  const existing = await OTP.findOne({ email });
  if (existing) {
    const elapsed = Date.now() - existing.createdAt.getTime();
    if (elapsed < RESEND_COOLDOWN_MS) {
      const wait = Math.ceil((RESEND_COOLDOWN_MS - elapsed) / 1000);
      return {
        ok: false,
        status: 429,
        message: `Please wait ${wait} seconds before requesting a new OTP.`,
      };
    }
  }

  const generatedOTP = generateOTP();

  await OTP.deleteMany({ email });
  await OTP.create({
    email,
    otp: generatedOTP,
    expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
  });

  await verifyEmail(email, generatedOTP);
  return { ok: true };
};

export const getLogInDetails = async (req, res) => {
  try {
    let { firstName, lastName, email, password, conformPassword } = req.body;

    if (!firstName || !lastName || !email || !password || !conformPassword) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }

    firstName = firstName.trim();
    lastName = lastName.trim();
    email = email.trim().toLowerCase();

    if (password !== conformPassword) {
      return res.status(400).json({
        success: false,
        message: "Confirm password is not same as password",
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser && existingUser.isVerified) {
      return res
        .status(409)
        .json({ success: false, message: "This Email already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (existingUser) {
      // registered earlier but never verified -> update details
      existingUser.firstName = firstName;
      existingUser.lastName = lastName;
      existingUser.password = hashedPassword;
      await existingUser.save();
    } else {
      await User.create({
        firstName,
        lastName,
        email,
        password: hashedPassword,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Details received. Now request an OTP.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while getting user details.",
      error: error.message,
    });
  }
};

export const sendLogInOTP = async (req, res) => {
  try {
    let { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }
    email = email.trim().toLowerCase();

    const result = await issueOTP(email);
    if (!result.ok) {
      return res
        .status(result.status)
        .json({ success: false, message: result.message });
    }

    return res
      .status(200)
      .json({ success: true, message: "OTP sent successfully!" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while sending OTP.",
      error: error.message,
    });
  }
};

export const resendLogInOTP = async (req, res) => {
  try {
    let { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }
    email = email.trim().toLowerCase();

    const result = await issueOTP(email);
    if (!result.ok) {
      return res
        .status(result.status)
        .json({ success: false, message: result.message });
    }

    return res
      .status(200)
      .json({ success: true, message: "A new OTP has been sent." });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while resending OTP.",
      error: error.message,
    });
  }
};

export const verifyLogInOTP = async (req, res) => {
  try {
    let { email, submittedOTP } = req.body;
    if (!email || !submittedOTP) {
      return res
        .status(400)
        .json({ success: false, message: "Email and OTP are required" });
    }
    email = email.trim().toLowerCase();

    const otpDoc = await OTP.findOne({ email });
    if (!otpDoc) {
      return res
        .status(404)
        .json({ success: false, message: "OTP not found or expired." });
    }

    if (new Date() > otpDoc.expiresAt) {
      await OTP.deleteOne({ _id: otpDoc._id });
      return res
        .status(400)
        .json({ success: false, message: "OTP has expired." });
    }

    if (String(submittedOTP).trim() !== otpDoc.otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    await User.updateOne({ email }, { isVerified: true });
    await OTP.deleteOne({ _id: otpDoc._id });

    return res
      .status(200)
      .json({ success: true, message: "OTP Verified successfully!" });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while verifying OTP.",
      error: error.message,
    });
  }
};

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
};

export const logIn = async (req, res) => {
  try {
    let { email, submittedPassword } = req.body;
    if (!email || !submittedPassword) {
      return res
        .status(400)
        .json({ success: false, message: "All fields are required" });
    }
    email = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res
        .status(400)
        .json({ success: false, message: "Wrong Email or Password." });
    }

    const isPasswordValid = await bcrypt.compare(
      submittedPassword,
      existingUser.password,
    );
    if (!isPasswordValid) {
      return res
        .status(400)
        .json({ success: false, message: "Wrong Email or Password." });
    }
    if (!existingUser.isVerified) {
      return res
        .status(403)
        .json({ success: false, message: "Please verify your account." });
    }

    const accessToken = jwt.sign(
      { id: existingUser._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "10d" },
    );
    const refreshToken = jwt.sign(
      { id: existingUser._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "30d" },
    );

    existingUser.isLoggedIn = true;
    await existingUser.save();

    await session.deleteMany({ userId: existingUser._id });
    await session.create({ userId: existingUser._id });

    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 10 * 24 * 60 * 60 * 1000,
    });
    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "welcome to online store 1",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while logging in the user",
      error: error.message,
    });
  }
};

export const logOut = async (req, res) => {
  try {
    const token =
      req.cookies?.accessToken || req.headers.authorization?.split(" ")[1];

    // Always clear cookies, even if the token is missing or bad
    const clearCookies = () => {
      res.clearCookie("accessToken", cookieOptions);
      res.clearCookie("refreshToken", cookieOptions);
    };

    if (!token) {
      clearCookies();
      return res
        .status(200)
        .json({ success: true, message: "Logged out successfully." });
    }

    let payload;
    try {
      // ignoreExpiration: a user with an expired token should still be able to log out
      payload = jwt.verify(token, process.env.JWT_SECRET_KEY, {
        ignoreExpiration: true,
      });
    } catch {
      clearCookies();
      return res
        .status(200)
        .json({ success: true, message: "Logged out successfully." });
    }

    await session.deleteMany({ userId: payload.id });
    await User.updateOne({ _id: payload.id }, { isLoggedIn: false });

    clearCookies();
    return res
      .status(200)
      .json({ success: true, message: "Logged out successfully." });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Something went wrong while logging out the user",
      error: error.message,
    });
  }
};