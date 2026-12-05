import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    profilePicPublicId: { type: String, default: "" },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false }, //googleid users don't have password
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    }, //sparrse only add this property to document when user actully login with googleId, this preventing createing multiple null googleId when user don't login with and giving error because of unique:true.
    role: { type: String, enum: ["user", "admin"], default: "user" },
    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },
    token: { type: String, default: null },
    isVerified: { type: Boolean, default: false },
    phoneNo: { type: String, default: "" },
  },
  { timestamps: true },
);

export const User = mongoose.model("userModel", userSchema);
