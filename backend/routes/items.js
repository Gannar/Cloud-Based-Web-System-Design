const express = require("express");
const {
  listItems,
  createItem,
  updateItem,
  deleteItem,
  resolveItem,
  getSummary,
} = require("../controllers/itemController");
const authMiddleware = require("../middleware/auth");
const asyncHandler = require("../utils/asyncHandler");

const router = express.Router();

router.use(authMiddleware);

router.get("/summary", asyncHandler(getSummary));
router.get("/", asyncHandler(listItems));
router.post("/", asyncHandler(createItem));
router.put("/:id", asyncHandler(updateItem));
router.delete("/:id", asyncHandler(deleteItem));
router.post("/:id/resolve", asyncHandler(resolveItem));

module.exports = router;
