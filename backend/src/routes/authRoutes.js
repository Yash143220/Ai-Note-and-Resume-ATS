const express = require("express");
const { body } = require("express-validator");
const { register, login, me } = require("../controllers/authController");
const auth = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");

const router = express.Router();

router.post(
  "/register",
  [body("name").trim().notEmpty(), body("email").isEmail(), body("password").isLength({ min: 6 })],
  asyncHandler(register)
);
router.post("/login", [body("email").isEmail(), body("password").notEmpty()], asyncHandler(login));
router.get("/me", auth, asyncHandler(me));

module.exports = router;
