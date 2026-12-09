import User from "../../models/userModel.js";
import Session from "../../models/sessionModel.js";
import generateAccessToken from "../../services/auth_Services/generateAccessToken.js";
import verifyRefreshToken from "../../services/auth_Services/verifyRefreshToken.js";
import { clearSession } from "../../services/auth_Services/clearSession.js";
import { accessCookieOptions } from "../../services/auth_Services/cookieOptions.js";
import { asyncHandler as handle } from "../../utils/asyncHandler.js";
import { ok, fail } from "../../utils/apiResponse.js";
import { isString } from "../../utils/authValidators.js";
import { toSafeUser } from "../../utils/toSafeUser.js";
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

export const get_user_details = handle(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return fail(res, 401, "Account not found. Please log in again.");
  return ok(res, "User details.", { user: toSafeUser(user) });
});
