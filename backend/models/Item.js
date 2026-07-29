const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ["Dairy", "Produce", "Meat", "Bakery", "Frozen", "Pantry", "Beverages", "Other"],
      default: "Other",
    },
    quantity: { type: Number, required: true, min: 0, default: 1 },
    unit: { type: String, default: "pcs", trim: true },
    expiryDate: { type: Date, required: true },
  },
  { timestamps: true }
);

itemSchema.index({ user: 1, expiryDate: 1 });

module.exports = mongoose.model("Item", itemSchema);
