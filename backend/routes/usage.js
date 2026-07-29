const express = require("express");
const { listUsage } = require("../controllers/usageController");
const authMiddleware = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.use(authMiddleware);
router.get("/", asyncHandler(listUsage));

module.exports = router;
