const express = require("express");
const { body } = require("express-validator");
const auth = require("../middleware/auth");
const asyncHandler = require("../middleware/asyncHandler");
const upload = require("../middleware/upload");
const {
  uploadMaterial,
  generateForMaterial,
  listMaterials,
  getMaterialById,
  deleteMaterial,
  refreshQuizQuestions,
  submitQuizAttempt,
  updateFlashcardProgress
} = require("../controllers/materialController");

const router = express.Router();

router.use(auth);

router.get("/", asyncHandler(listMaterials));
router.get("/:id", asyncHandler(getMaterialById));
router.delete("/:id", asyncHandler(deleteMaterial));

router.post(
  "/upload",
  upload.single("file"),
  [body("title").optional().isString(), body("pastedNotes").optional().isString()],
  asyncHandler(uploadMaterial)
);

router.post("/:id/generate", asyncHandler(generateForMaterial));
router.post("/:id/quiz-refresh", asyncHandler(refreshQuizQuestions));
router.post("/:id/quiz-attempt", asyncHandler(submitQuizAttempt));
router.patch("/:id/flashcards-progress", asyncHandler(updateFlashcardProgress));

module.exports = router;
