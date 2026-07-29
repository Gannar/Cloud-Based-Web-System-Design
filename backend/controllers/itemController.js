const Item = require("../models/Item");
const UsageLog = require("../models/UsageLog");

const EXPIRING_SOON_DAYS = 3;

function daysFromNow(days) {
  const date = new Date();
  date.setHours(23, 59, 59, 999);
  date.setDate(date.getDate() + days);
  return date;
}

async function listItems(req, res) {
  const items = await Item.find({ user: req.user._id }).sort({ expiryDate: 1 });
  res.json({ items });
}

async function createItem(req, res) {
  const { name, category, quantity, unit, expiryDate } = req.body;

  if (!name || !expiryDate) {
    return res.status(400).json({ message: "Name and expiry date are required" });
  }

  const item = await Item.create({
    user: req.user._id,
    name,
    category,
    quantity,
    unit,
    expiryDate,
  });
  res.status(201).json({ item });
}

async function updateItem(req, res) {
  const item = await Item.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }

  const { name, category, quantity, unit, expiryDate } = req.body;
  if (name !== undefined) item.name = name;
  if (category !== undefined) item.category = category;
  if (quantity !== undefined) item.quantity = quantity;
  if (unit !== undefined) item.unit = unit;
  if (expiryDate !== undefined) item.expiryDate = expiryDate;

  await item.save();
  res.json({ item });
}

async function deleteItem(req, res) {
  const item = await Item.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }
  res.json({ message: "Item deleted" });
}

async function resolveItem(req, res) {
  const { status, quantity } = req.body;
  if (!["consumed", "wasted"].includes(status)) {
    return res.status(400).json({ message: "Status must be 'consumed' or 'wasted'" });
  }

  const item = await Item.findOne({ _id: req.params.id, user: req.user._id });
  if (!item) {
    return res.status(404).json({ message: "Item not found" });
  }

  const resolvedQty = quantity && quantity > 0 && quantity < item.quantity ? quantity : item.quantity;

  await UsageLog.create({
    user: req.user._id,
    itemName: item.name,
    category: item.category,
    quantity: resolvedQty,
    unit: item.unit,
    status,
  });

  if (resolvedQty >= item.quantity) {
    await item.deleteOne();
  } else {
    item.quantity -= resolvedQty;
    await item.save();
  }

  res.json({ message: `Item marked as ${status}` });
}

async function getSummary(req, res) {
  const userId = req.user._id;
  const now = new Date();
  const soonCutoff = daysFromNow(EXPIRING_SOON_DAYS);

  const [totalItems, expiredItems, expiringSoonItems, usageAgg] = await Promise.all([
    Item.countDocuments({ user: userId }),
    Item.find({ user: userId, expiryDate: { $lt: now } }).sort({ expiryDate: 1 }),
    Item.find({ user: userId, expiryDate: { $gte: now, $lte: soonCutoff } }).sort({ expiryDate: 1 }),
    UsageLog.aggregate([
      { $match: { user: userId } },
      { $group: { _id: "$status", count: { $sum: 1 }, quantity: { $sum: "$quantity" } } },
    ]),
  ]);

  const usageStats = { consumed: { count: 0, quantity: 0 }, wasted: { count: 0, quantity: 0 } };
  usageAgg.forEach((entry) => {
    usageStats[entry._id] = { count: entry.count, quantity: entry.quantity };
  });

  res.json({
    totalItems,
    expiredCount: expiredItems.length,
    expiringSoonCount: expiringSoonItems.length,
    expiredItems,
    recommendations: expiringSoonItems,
    usageStats,
  });
}

module.exports = { listItems, createItem, updateItem, deleteItem, resolveItem, getSummary };
