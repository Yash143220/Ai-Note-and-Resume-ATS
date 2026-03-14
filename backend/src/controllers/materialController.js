const { validationResult } = require("express-validator");
const StudyMaterial = require("../models/StudyMaterial");
const { extractText } = require("../utils/textExtractor");
const { uploadFileToStorage, deleteFileFromStorage } = require("../services/s3Service");
const { generateStudyContent, generateQuizQuestions } = require("../services/aiService");

const buildSourceType = (file, pastedNotes) => {
  if (pastedNotes) return "paste";
  if (!file) return "text";
  if (file.mimetype === "application/vnd.openxmlformats-officedocument.presentationml.presentation") return "pptx";
  return file.mimetype === "application/pdf" ? "pdf" : "text";
};

const hasUsefulSummary = (summary) => {
  if (!summary) return false;
  return Boolean(
    (summary.structuredSummary || []).length ||
      (summary.keyConcepts || []).length ||
      (summary.importantFormulas || []).length ||
      (summary.highlightedKeywords || []).length ||
      (summary.simplifiedExplanation || "").trim()
  );
};

const hasGeneratedContent = (generated) =>
  hasUsefulSummary(generated.summary) ||
  (generated.flashcards || []).length > 0 ||
  (generated.quizQuestions || []).length > 0;

const uploadMaterial = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const file = req.file;
  const { title, pastedNotes } = req.body;

  if (!file && !pastedNotes) {
    return res.status(400).json({ message: "Provide a file or pasted notes" });
  }

  const extractedFromFile = file ? await extractText(file) : "";
  const extractedText = (pastedNotes || extractedFromFile || "").trim();

  if (!extractedText) {
    return res.status(400).json({ message: "No readable text found" });
  }

  const storage = file ? await uploadFileToStorage(file, req.user.id) : { url: null, key: null };

  const material = await StudyMaterial.create({
    userId: req.user.id,
    title: title || file?.originalname || "Untitled Material",
    sourceType: buildSourceType(file, pastedNotes),
    originalFileName: file?.originalname,
    storageUrl: storage.url,
    storageKey: storage.key,
    extractedText,
    generationStatus: "pending"
  });

  res.status(201).json({ material });
};

const generateForMaterial = async (req, res) => {
  const material = await StudyMaterial.findOne({
    _id: req.params.id,
    userId: req.user.id
  });

  if (!material) {
    return res.status(404).json({ message: "Material not found" });
  }

  try {
    const generated = await generateStudyContent(material.extractedText);

    if (!hasGeneratedContent(generated)) {
      throw new Error("AI returned empty content. Please retry generation.");
    }

    material.summary = generated.summary;
    material.flashcards = generated.flashcards;
    material.quizQuestions = generated.quizQuestions;
    material.generationStatus = "completed";
    await material.save();

    res.json({ material });
  } catch (error) {
    material.generationStatus = "failed";
    await material.save();
    res.status(500).json({ message: `AI generation failed: ${error.message}` });
  }
};

const listMaterials = async (req, res) => {
  const materials = await StudyMaterial.find({ userId: req.user.id })
    .sort({ createdAt: -1 })
    .select("title sourceType generationStatus flashcardProgress quizAttempts createdAt summary highlightedKeywords");

  res.json({ materials });
};

const getMaterialById = async (req, res) => {
  const material = await StudyMaterial.findOne({
    _id: req.params.id,
    userId: req.user.id
  });

  if (!material) {
    return res.status(404).json({ message: "Material not found" });
  }

  res.json({ material });
};

const deleteMaterial = async (req, res) => {
  const material = await StudyMaterial.findOne({
    _id: req.params.id,
    userId: req.user.id
  });

  if (!material) {
    return res.status(404).json({ message: "Material not found" });
  }

  try {
    await deleteFileFromStorage(material.storageKey);
  } catch (_error) {
    // Continue deleting DB record even if remote file deletion fails.
  }
  await material.deleteOne();

  res.json({ message: "Material deleted" });
};

const submitQuizAttempt = async (req, res) => {
  const { answers } = req.body;

  if (!Array.isArray(answers)) {
    return res.status(400).json({ message: "answers must be an array" });
  }

  const material = await StudyMaterial.findOne({
    _id: req.params.id,
    userId: req.user.id
  });

  if (!material) {
    return res.status(404).json({ message: "Material not found" });
  }

  const questions = material.quizQuestions || [];
  const total = questions.length;

  const normalize = (value) =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  const tokenize = (value) =>
    normalize(value)
      .split(" ")
      .filter((token) => token.length > 1);

  const toInitialism = (value) =>
    tokenize(value)
      .map((token) => token[0])
      .join("");

  const normalizeBoolean = (value) => {
    const cleaned = normalize(value);
    if (["true", "t", "yes", "y", "1"].includes(cleaned)) return "true";
    if (["false", "f", "no", "n", "0"].includes(cleaned)) return "false";
    return cleaned;
  };

  const splitExpectedVariants = (answer) => {
    const raw = String(answer || "").trim();
    return raw
      .split(/\s*(?:\||\/|,|;| or )\s*/i)
      .map((v) => v.trim())
      .filter(Boolean);
  };

  const shortAnswerMatches = (userAnswer, expectedAnswer) => {
    const userNorm = normalize(userAnswer);
    if (!userNorm) return false;

    const userInitialism = toInitialism(userNorm);

    const expectedVariants = splitExpectedVariants(expectedAnswer);
    for (const expectedRaw of expectedVariants) {
      const expectedNorm = normalize(expectedRaw);
      if (!expectedNorm) continue;

      const expectedInitialism = toInitialism(expectedNorm);

      if (userNorm === expectedNorm) return true;
      if (userNorm.includes(expectedNorm) || expectedNorm.includes(userNorm)) return true;

      // Acronym/full-form equivalence, e.g. "saas" <-> "software as a service"
      if (expectedNorm.length >= 2 && expectedNorm.length <= 10 && userInitialism === expectedNorm) return true;
      if (userNorm.length >= 2 && userNorm.length <= 10 && expectedInitialism === userNorm) return true;

      const userTokens = new Set(tokenize(userNorm));
      const expectedTokens = new Set(tokenize(expectedNorm));
      if (!expectedTokens.size) continue;

      let overlap = 0;
      expectedTokens.forEach((token) => {
        if (userTokens.has(token)) overlap += 1;
      });

      const coverage = overlap / expectedTokens.size;
      if (expectedTokens.size <= 3 && coverage >= 1) return true;
      if (expectedTokens.size > 3 && coverage >= 0.6) return true;
    }

    return false;
  };

  const isAnswerCorrect = (question, userAnswer) => {
    const expected = question?.answer || "";
    const type = question?.type;

    if (type === "true_false") {
      return normalizeBoolean(userAnswer) === normalizeBoolean(expected);
    }

    if (type === "short_answer") {
      return shortAnswerMatches(userAnswer, expected);
    }

    return normalize(userAnswer) === normalize(expected);
  };

  let correct = 0;
  const feedback = questions.map((q, index) => {
    const userAnswer = (answers[index] || "").toString();
    const isCorrect = isAnswerCorrect(q, userAnswer);
    if (isCorrect) correct += 1;

    return {
      question: q.question,
      userAnswer: answers[index] || "",
      correctAnswer: q.answer,
      isCorrect,
      explanation: q.explanation || ""
    };
  });

  const scorePercent = total ? Math.round((correct / total) * 100) : 0;

  material.quizAttempts.totalAttempts += 1;
  material.quizAttempts.totalCorrect += correct;
  material.quizAttempts.latestScorePercent = scorePercent;
  await material.save();

  res.json({
    analytics: {
      total,
      correct,
      scorePercent
    },
    feedback
  });
};

const refreshQuizQuestions = async (req, res) => {
  const material = await StudyMaterial.findOne({
    _id: req.params.id,
    userId: req.user.id
  });

  if (!material) {
    return res.status(404).json({ message: "Material not found" });
  }

  if (!material.extractedText || !material.extractedText.trim()) {
    return res.status(400).json({ message: "No extracted source text found for this material" });
  }

  const refreshedQuiz = await generateQuizQuestions({
    sourceText: material.extractedText,
    previousQuestions: material.quizQuestions || []
  });

  if (!refreshedQuiz.length) {
    return res.status(500).json({ message: "Quiz refresh returned no questions. Please try again." });
  }

  material.quizQuestions = refreshedQuiz;
  material.generationStatus = "completed";
  await material.save();

  res.json({ material });
};

const updateFlashcardProgress = async (req, res) => {
  const { reviewed, mastered } = req.body;

  const material = await StudyMaterial.findOne({
    _id: req.params.id,
    userId: req.user.id
  });

  if (!material) {
    return res.status(404).json({ message: "Material not found" });
  }

  material.flashcardProgress.reviewed = Number(reviewed) || 0;
  material.flashcardProgress.mastered = Number(mastered) || 0;
  await material.save();

  res.json({ flashcardProgress: material.flashcardProgress });
};

module.exports = {
  uploadMaterial,
  generateForMaterial,
  listMaterials,
  getMaterialById,
  deleteMaterial,
  refreshQuizQuestions,
  submitQuizAttempt,
  updateFlashcardProgress
};
