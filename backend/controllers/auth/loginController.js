import bcrypt from "bcryptjs";
import cloudinary from "../../configs/cloudinary.js";
import User from "../../models/userModel.js";
import { createSession } from "../../services/auth_Services/createSession.js";
import { clearSession } from "../../services/auth_Services/clearSession.js";
import { verifyGoogleCredential } from "../../services/auth_Services/googleVerify.js";
import { asyncHandler as handle } from "../../utils/asyncHandler.js";
import { ok, fail } from "../../utils/apiResponse.js";
import { isString, getBody, cleanEmail } from "../../utils/authValidators.js";
import { DUMMY_HASH } from "../../utils/authConstants.js";
import { toSafeUser } from "../../utils/toSafeUser.js";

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

export const logOut_user = handle(async (req, res) => {
  await clearSession(req, res);
  return ok(res, "Logged out.");
});
