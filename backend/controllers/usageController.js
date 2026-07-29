const UsageLog = require("../models/UsageLog");

async function listUsage(req, res) {
  const logs = await UsageLog.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  res.json({ logs });
}

module.exports = { listUsage };
