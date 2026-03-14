const mongoose = require("mongoose");

const flashcardSchema = new mongoose.Schema(
  {
    question: String,
    answer: String
  },
  { _id: false }
);

const quizQuestionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["multiple_choice", "short_answer", "true_false"],
      required: true
    },
    question: { type: String, required: true },
    options: [String],
    answer: { type: String, required: true },
    explanation: String
  },
  { _id: false }
);

const summarySchema = new mongoose.Schema(
  {
    structuredSummary: [String],
    keyConcepts: [String],
    importantFormulas: [String],
    simplifiedExplanation: String,
    highlightedKeywords: [String]
  },
  { _id: false }
);

const studyMaterialSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    sourceType: { type: String, enum: ["pdf", "text", "pptx", "paste"], required: true },
    originalFileName: String,
    storageUrl: String,
    storageKey: String,
    extractedText: { type: String, required: true },
    summary: summarySchema,
    flashcards: [flashcardSchema],
    quizQuestions: [quizQuestionSchema],
    generationStatus: {
      type: String,
      enum: ["pending", "completed", "failed"],
      default: "pending"
    },
    quizAttempts: {
      totalAttempts: { type: Number, default: 0 },
      totalCorrect: { type: Number, default: 0 },
      latestScorePercent: { type: Number, default: 0 }
    },
    flashcardProgress: {
      reviewed: { type: Number, default: 0 },
      mastered: { type: Number, default: 0 }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("StudyMaterial", studyMaterialSchema);
