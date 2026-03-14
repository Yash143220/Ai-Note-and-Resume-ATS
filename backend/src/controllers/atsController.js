const { generateAtsAnalysis } = require("../services/aiService");
const { extractText } = require("../utils/textExtractor");

const analyzeAts = async (req, res) => {
  const { resumeText, targetRole } = req.body || {};

  if (!resumeText || !resumeText.trim()) {
    return res.status(400).json({ message: "resumeText is required" });
  }

  const analysis = await generateAtsAnalysis({
    resumeText: resumeText.trim(),
    targetRole: (targetRole || "General role").trim()
  });

  res.json({ analysis });
};

const analyzeAtsUpload = async (req, res) => {
  const file = req.file;
  const { targetRole } = req.body || {};

  if (!file) {
    return res.status(400).json({ message: "Resume file is required" });
  }

  const resumeText = await extractText(file);
  if (!resumeText || !resumeText.trim()) {
    return res.status(400).json({ message: "Could not extract readable text from the uploaded resume" });
  }

  const analysis = await generateAtsAnalysis({
    resumeText: resumeText.trim(),
    targetRole: (targetRole || "General role").trim()
  });

  res.json({ analysis, extractedLength: resumeText.length });
};

module.exports = { analyzeAts, analyzeAtsUpload };
