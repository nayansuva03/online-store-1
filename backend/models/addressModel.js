import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      // no `index: true` here: the schema.index() below already indexes `user`
    },
    fullName: { type: String, required: true, trim: true }, // receiver name
    phoneNo: {
      type: String,
      required: true,
      trim: true,
      match: [/^[6-9]\d{9}$/, "Enter a valid 10-digit mobile number"], // receiver phone
    },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, default: "", trim: true },
    landmark: { type: String, default: "", trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    pincode: {
      type: String,
      required: true,
      trim: true,
      match: [/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"],
    },
    country: { type: String, default: "India", trim: true },
    type: { type: String, enum: ["home", "work", "other"], default: "home" },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Database-level guarantee: a user can have at most ONE default address.
// So when setting a new default, first unset the old one:
// await Address.updateMany({ user }, { isDefault: false });
addressSchema.index(
  { user: 1 },
  { unique: true, partialFilterExpression: { isDefault: true } },
);

export default mongoose.model("Address", addressSchema);