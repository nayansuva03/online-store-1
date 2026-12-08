import Session from "../../models/sessionModel.js";
import generateAccessToken from "./generateAccessToken.js";
import generateRefreshToken from "./generateRefreshToken.js";
import {
  accessCookieOptions,
  refreshCookieOptions,
  REFRESH_TOKEN_MAX_AGE_MS,
} from "./cookieOptions.js";

// Creates a login session for this device: saves the HASH of the refresh token
// in the database and sets both tokens as HTTP-only cookies.
export const createSession = async (user, req, res) => {
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  await Session.create({
    userId: user._id,
    refreshTokenHash: Session.hashToken(refreshToken),
    expiresAt: new Date(Date.now() + REFRESH_TOKEN_MAX_AGE_MS),
    userAgent: (req.get("user-agent") || "").slice(0, 300),
    ip: req.ip || "",
  });

  res.cookie("accessToken", accessToken, accessCookieOptions);
  res.cookie("refreshToken", refreshToken, refreshCookieOptions);
};
