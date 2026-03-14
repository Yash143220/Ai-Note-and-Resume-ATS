const StudyMaterial = require("../models/StudyMaterial");

const getSummary = async (req, res) => {
  const materials = await StudyMaterial.find({ userId: req.user.id });

  const uploadedCount = materials.length;
  const generatedCount = materials.filter((item) => item.generationStatus === "completed").length;

  let totalFlashcards = 0;
  let reviewedFlashcards = 0;
  let masteredFlashcards = 0;
  let latestQuizAverage = 0;

  materials.forEach((item) => {
    totalFlashcards += item.flashcards?.length || 0;
    reviewedFlashcards += item.flashcardProgress?.reviewed || 0;
    masteredFlashcards += item.flashcardProgress?.mastered || 0;
    latestQuizAverage += item.quizAttempts?.latestScorePercent || 0;
  });

  const quizPerformance = uploadedCount ? Math.round(latestQuizAverage / uploadedCount) : 0;

  res.json({
    uploadedCount,
    generatedCount,
    totalFlashcards,
    reviewedFlashcards,
    masteredFlashcards,
    quizPerformance,
    completionRate: uploadedCount ? Math.round((generatedCount / uploadedCount) * 100) : 0
  });
};

module.exports = { getSummary };
