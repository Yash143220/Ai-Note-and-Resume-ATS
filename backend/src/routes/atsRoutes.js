const express = require("express");
const auth = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const upload = require("../middleware/upload");
const { analyzeAts, analyzeAtsUpload } = require("../controllers/atsController");

const router = express.Router();

router.use(auth);
router.post("/analyze", asyncHandler(analyzeAts));
router.post("/analyze-upload", upload.single("file"), asyncHandler(analyzeAtsUpload));

module.exports = router;
