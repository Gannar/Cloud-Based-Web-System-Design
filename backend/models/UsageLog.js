const mongoose = require("mongoose");

const usageLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    itemName: { type: String, required: true },
    category: { type: String, default: "Other" },
    quantity: { type: Number, required: true, min: 0 },
    unit: { type: String, default: "pcs" },
    status: { type: String, enum: ["consumed", "wasted"], required: true },
  },
  { timestamps: true }
);

usageLogSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("UsageLog", usageLogSchema);
