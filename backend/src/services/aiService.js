const axios = require("axios");

const baseUrl = process.env.SCITELY_BASE_URL || "https://api.scitely.com/v1";

const normalizeApiKey = (value) => (value || "").replace(/^Bearer\s+/i, "").trim();

const getModel = () => process.env.SCITELY_MODEL || "deepseek-v3";

const getInvokeUrl = () => `${baseUrl}/chat/completions`;

const buildPayload = (content) => ({
  model: getModel(),
  messages: [
    {
      role: "user",
      content
    }
  ],
  response_format: { type: "json_object" },
  max_tokens: 4096,
  temperature: 0.3,
  top_p: 1
});

const safeExtractJson = (rawContent) => {
  const text = (rawContent || "").trim();
  if (!text) return null;

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    return text.slice(firstBrace, lastBrace + 1);
  }

  return null;
};

const parseJsonResponse = (rawContent) => {
  const cleaned = (rawContent || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch (_error) {
    const firstBrace = cleaned.indexOf("{");
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("AI response was not valid JSON");
  }
};

const invokeAI = async (prompt) => {
  if (!process.env.SCITELY_API_KEY) {
    throw new Error("SCITELY_API_KEY is missing");
  }

  const apiKey = normalizeApiKey(process.env.SCITELY_API_KEY);
  if (!apiKey) {
    throw new Error("SCITELY_API_KEY is invalid");
  }

  const headers = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    Accept: "application/json"
  };

  const payload = buildPayload(prompt);
  const invokeUrl = getInvokeUrl();

  let response;
  try {
    response = await axios.post(invokeUrl, payload, {
      headers,
      responseType: "json",
      timeout: 180000
    });
  } catch (error) {
    const status = error.response?.status;
    const rawDetail = error.response?.data;
    const detail =
      typeof rawDetail === "string"
        ? rawDetail
        : rawDetail
          ? JSON.stringify(rawDetail)
          : error.message;

    throw new Error(`Scitely API request failed${status ? ` (${status})` : ""}: ${detail}`);
  }

  return response.data?.choices?.[0]?.message?.content || "{}";
};

const invokeAIJson = async (prompt) => {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const raw = await invokeAI(prompt);
      return parseJsonResponse(raw);
    } catch (error) {
      lastError = error;
    }
  }

  const rawRetry = await invokeAI(`${prompt}\n\nIMPORTANT: Return ONLY valid JSON. No markdown, no code fences, no prose.`);
  const extracted = safeExtractJson(rawRetry);
  if (extracted) {
    try {
      return JSON.parse(extracted);
    } catch (_error) {
      // Fall through to final error.
    }
  }

  throw new Error(`AI JSON parsing failed after retries: ${lastError?.message || "Unknown error"}`);
};

const toStringArray = (value) => {
  if (Array.isArray(value)) {
    return value.map((v) => String(v || "").trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(/\n|,|;|\u2022|\-/)
      .map((v) => v.trim())
      .filter((v) => v.length > 2);
  }

  return [];
};

const normalizeStudyPayload = (parsed) => {
  const summaryRaw = parsed?.summary || parsed?.notesSummary || {};
  const flashcardsRaw = parsed?.flashcards || parsed?.flashCards || [];
  const quizRaw = parsed?.quizQuestions || parsed?.quiz || [];

  const summary = {
    structuredSummary: toStringArray(summaryRaw.structuredSummary),
    keyConcepts: toStringArray(summaryRaw.keyConcepts),
    importantFormulas: toStringArray(summaryRaw.importantFormulas),
    simplifiedExplanation: String(summaryRaw.simplifiedExplanation || "").trim(),
    highlightedKeywords: toStringArray(summaryRaw.highlightedKeywords)
  };

  const flashcards = Array.isArray(flashcardsRaw)
    ? flashcardsRaw
        .map((card) => ({
          question: String(card?.question || "").trim(),
          answer: String(card?.answer || "").trim()
        }))
        .filter((card) => card.question && card.answer)
    : [];

  const quizQuestions = Array.isArray(quizRaw)
    ? quizRaw
        .map((q) => ({
          type: ["multiple_choice", "short_answer", "true_false"].includes(q?.type)
            ? q.type
            : "short_answer",
          question: String(q?.question || "").trim(),
          options: Array.isArray(q?.options) ? q.options.map((o) => String(o || "").trim()).filter(Boolean) : [],
          answer: String(q?.answer || "").trim(),
          explanation: String(q?.explanation || "").trim()
        }))
        .filter((q) => q.question && q.answer)
    : [];

  return { summary, flashcards, quizQuestions };
};

const hasAnyStudyContent = (payload) =>
  Boolean(
    payload.summary.structuredSummary.length ||
      payload.summary.keyConcepts.length ||
      payload.summary.importantFormulas.length ||
      payload.summary.simplifiedExplanation ||
      payload.summary.highlightedKeywords.length ||
      payload.flashcards.length ||
      payload.quizQuestions.length
  );

const generateStudyContentFallback = async (sourceText) => {
  const prompt = `Generate strict JSON only with this shape:
{
  "summary": {
    "structuredSummary": ["bullet"],
    "keyConcepts": ["concept"],
    "importantFormulas": ["formula"],
    "simplifiedExplanation": "simple explanation",
    "highlightedKeywords": ["keyword"]
  },
  "flashcards": [{"question":"...","answer":"..."}],
  "quizQuestions": [{"type":"multiple_choice|short_answer|true_false","question":"...","options":["A","B","C","D"],"answer":"...","explanation":"..."}]
}
Rules:
- Be generous: always provide useful content even for short source text.
- Create at least 8 flashcards.
- Create 9 quiz questions total.
- Output valid JSON only.

Source content:
${(sourceText || "").slice(0, 12000)}`;

  const parsed = await invokeAIJson(prompt);
  return normalizeStudyPayload(parsed);
};

const generateStudyContent = async (sourceText) => {
  const prompt = `You are an AI study assistant. Analyze the content and return strict JSON with this shape:
{
  "summary": {
    "structuredSummary": ["bullet"],
    "keyConcepts": ["concept"],
    "importantFormulas": ["formula"],
    "simplifiedExplanation": "simple explanation",
    "highlightedKeywords": ["keyword"]
  },
  "flashcards": [
    {"question":"...", "answer":"..."}
  ],
  "quizQuestions": [
    {
      "type":"multiple_choice|true_false",
      "question":"...",
      "options":["A","B","C","D"],
      "answer":"...",
      "explanation":"..."
    }
  ]
}
Rules:
- Return JSON only.
- Create at least 8 flashcards.
- Create exactly 9 quiz questions: 6 multiple_choice and 3 true_false.
- Keep content factual to provided source.
Source content:\n${sourceText.slice(0, 12000)}`;

  const parsed = await invokeAIJson(prompt);
  const normalized = normalizeStudyPayload(parsed);

  if (hasAnyStudyContent(normalized)) {
    return normalized;
  }

  const fallback = await generateStudyContentFallback(sourceText);
  return fallback;
};

const generateQuizQuestions = async ({ sourceText, previousQuestions = [] }) => {
  const previous = Array.isArray(previousQuestions)
    ? previousQuestions.map((q) => q?.question).filter(Boolean).slice(0, 20)
    : [];

  const prompt = `You are an AI study assistant. Create a fresh quiz from the source text.
Return strict JSON only with shape:
{
  "quizQuestions": [
    {
      "type":"multiple_choice|true_false",
      "question":"...",
      "options":["A","B","C","D"],
      "answer":"...",
      "explanation":"..."
    }
  ]
}
Rules:
- Exactly 9 quiz questions: 6 multiple_choice and 3 true_false.
- Make questions different from previously used questions where possible.
- Return JSON only.

Previously used questions to avoid:
${previous.join("\n") || "None"}

Source content:
${(sourceText || "").slice(0, 12000)}`;

  const parsed = await invokeAIJson(prompt);
  return Array.isArray(parsed.quizQuestions) ? parsed.quizQuestions : [];
};

const generateAtsAnalysis = async ({ resumeText, targetRole }) => {
  const roleContext = (targetRole || "General role").trim();
  const prompt = `You are an ATS expert recruiter.
Analyze this resume text and return strict JSON with this shape:
{
  "overallScore": 0,
  "categoryScores": {
    "keywords": 0,
    "formatAndReadability": 0,
    "experienceImpact": 0,
    "skillsCoverage": 0
  },
  "strengths": ["strength"],
  "missingKeywords": ["keyword"],
  "improvements": [
    {
      "title": "what to improve",
      "why": "why this matters for ATS",
      "howToImprove": "specific action"
    }
  ],
  "rewrittenBulletExamples": ["improved bullet"]
}
Rules:
- Return JSON only.
- All scores must be integers from 0 to 100.
- Give at least 5 improvements.
- Give at least 8 missing keywords.
- Give at least 4 rewritten bullet examples.
Target role:
${roleContext}

Resume content:
${(resumeText || "").slice(0, 16000)}`;

  const parsed = await invokeAIJson(prompt);

  const toScore = (value) => {
    const n = Number(value);
    if (!Number.isFinite(n)) return 0;
    return Math.max(0, Math.min(100, Math.round(n)));
  };

  return {
    overallScore: toScore(parsed.overallScore),
    categoryScores: {
      keywords: toScore(parsed.categoryScores?.keywords),
      formatAndReadability: toScore(parsed.categoryScores?.formatAndReadability),
      experienceImpact: toScore(parsed.categoryScores?.experienceImpact),
      skillsCoverage: toScore(parsed.categoryScores?.skillsCoverage)
    },
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
    missingKeywords: Array.isArray(parsed.missingKeywords) ? parsed.missingKeywords : [],
    improvements: Array.isArray(parsed.improvements) ? parsed.improvements : [],
    rewrittenBulletExamples: Array.isArray(parsed.rewrittenBulletExamples) ? parsed.rewrittenBulletExamples : []
  };
};

module.exports = { generateStudyContent, generateAtsAnalysis, generateQuizQuestions };
