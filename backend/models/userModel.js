import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, default: "", trim: true },
    profilePicPublicId: { type: String, default: "" },
    profilePicUrl: { type: String, default: "" }, // Google avatar URL
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, select: false }, // Google-only users have no password
    googleId: { type: String, unique: true, sparse: true }, // sparse: many users may have no googleId
    role: { type: String, enum: ["user", "admin"], default: "user" },
    // which login methods this account has: ["local"], ["google"] or both
    authProviders: {
      type: [{ type: String, enum: ["local", "google"] }],
      default: ["local"],
    },
    isVerified: { type: Boolean, default: false },
    phoneNo: { type: String, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
