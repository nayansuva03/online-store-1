import Session from "../../models/sessionModel.js";
import { clearCookieOptions } from "./cookieOptions.js";

// Logs out THIS device: deletes its session and clears both cookies.
export const clearSession = async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (typeof refreshToken === "string" && refreshToken) {
    await Session.deleteOne({ refreshTokenHash: Session.hashToken(refreshToken) });
  }
  res.clearCookie("accessToken", clearCookieOptions);
  res.clearCookie("refreshToken", clearCookieOptions);
};

// Logs the user out of ALL devices (used after a password change or reset).
export const clearAllSessions = async (userId) => {
  await Session.deleteMany({ userId });
};
