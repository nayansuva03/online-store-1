import mongoose from "mongoose";
import crypto from "crypto";

const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    // snapshot: copied from Product at the time of purchase
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    image: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const orderSchema = new mongoose.Schema(
  {
    // human-friendly id to show customers, e.g. ORD-M3K9X2-A1B2C3
    orderNumber: { type: String, unique: true, index: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: {
      type: [orderItemSchema],
      validate: [(v) => v.length > 0, "Order must have at least one item"],
    },
    // snapshot: copied from Address, NOT a reference
    shippingAddress: {
      fullName: { type: String, required: true },
      phoneNo: { type: String, required: true },
      line1: { type: String, required: true },
      line2: { type: String, default: "" },
      landmark: { type: String, default: "" },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      country: { type: String, default: "India" },
    },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ["cod", "online"], required: true },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
    },
    paymentId: { type: String, default: "" }, // Razorpay/Stripe id
    orderStatus: {
      type: String,
      enum: ["placed", "confirmed", "shipped", "delivered", "cancelled"],
      default: "placed",
    },
  },
  { timestamps: true },
);

// generate orderNumber automatically on creation
orderSchema.pre("validate", function (next) {
  if (this.isNew && !this.orderNumber) {
    const time = Date.now().toString(36).toUpperCase();
    const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
    this.orderNumber = `ORD-${time}-${rand}`;
  }
  next();
});

// fast "my orders, newest first"
orderSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Order", orderSchema);
