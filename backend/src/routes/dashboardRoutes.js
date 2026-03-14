const express = require("express");
const auth = require("../middleware/auth");
const { getSummary } = require("../controllers/dashboardController");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.get("/summary", auth, asyncHandler(getSummary));

module.exports = router;
