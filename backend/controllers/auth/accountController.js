import bcrypt from "bcryptjs";
import cloudinary from "../../configs/cloudinary.js";
import User from "../../models/userModel.js";
import { verifyGoogleCredential } from "../../services/auth_Services/googleVerify.js";
import { asyncHandler as handle } from "../../utils/asyncHandler.js";
import { ok, fail } from "../../utils/apiResponse.js";
import { isString, getBody } from "../../utils/authValidators.js";
import { PHONE_REGEX } from "../../utils/authConstants.js";
import { toSafeUser } from "../../utils/toSafeUser.js";

export const link_googleid_for_password_users = handle(async (req, res) => {
  const body = getBody(req);

  const user = await User.findById(req.user.id).select("+password");
  if (!user) return fail(res, 401, "Account not found. Please log in again.");
  if (user.googleId)
    return fail(
      res,
      400,
      "A Google account is already linked to this account.",
    );
  if (!user.password) return fail(res, 400, "Create a password first.");

  if (
    !isString(body.currentPassword) ||
    body.currentPassword.length > 72 ||
    !(await bcrypt.compare(body.currentPassword, user.password))
  ) {
    return fail(res, 401, "Current password is incorrect.");
  }

  const g = await verifyGoogleCredential(body.googleCredential);
  if (!g)
    return fail(res, 401, "Google verification failed. Please try again.");
  if (!g.email_verified)
    return fail(res, 400, "That Google email is not verified.");

  const taken = await User.findOne({ googleId: g.sub });
  if (taken)
    return fail(
      res,
      409,
      "This Google account is already linked to another account.",
    );

  user.googleId = g.sub;
  if (!user.authProviders.includes("google")) user.authProviders.push("google");
  if (!user.profilePicUrl && g.picture) user.profilePicUrl = g.picture;
  await user.save();

  return ok(res, "Google account linked.", { user: toSafeUser(user) });
});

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

// Uploads the image buffer (multer memoryStorage) to Cloudinary
const uploadBuffer = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "avatars",
          resource_type: "image",
          transformation: [{ width: 512, height: 512, crop: "limit" }],
        },
        (err, result) => (err ? reject(err) : resolve(result)),
      )
      .end(buffer);
  });

export const update_profile_picture = handle(async (req, res) => {
  if (!req.file) return fail(res, 400, "Please choose an image to upload.");

  const user = await User.findById(req.user.id);
  if (!user) return fail(res, 401, "Account not found. Please log in again.");

  const up = await uploadBuffer(req.file.buffer);
  const oldPublicId = user.profilePicPublicId;

  user.profilePicPublicId = up.public_id;
  await user.save();

  // delete the previous picture only after the new one is saved
  if (oldPublicId && oldPublicId !== up.public_id) {
    cloudinary.uploader
      .destroy(oldPublicId)
      .catch((err) => console.error("[old avatar]", err.message));
  }

  return ok(res, "Profile picture updated.", { user: toSafeUser(user) });
});
