const pdfParse = require("pdf-parse");
const JSZip = require("jszip");

const PDF_WARNING_PATTERNS = [/^Warning:\s*TT:\s*undefined function:/i];

const runWithPdfWarningsFiltered = async (task) => {
  const originalWarn = console.warn;
  console.warn = (...args) => {
    const message = args.map((arg) => (typeof arg === "string" ? arg : String(arg))).join(" ").trim();
    const shouldIgnore = PDF_WARNING_PATTERNS.some((pattern) => pattern.test(message));
    if (shouldIgnore) return;
    originalWarn(...args);
  };

  try {
    return await task();
  } finally {
    console.warn = originalWarn;
  }
};

const decodeXmlEntities = (value) =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#10;/g, "\n")
    .replace(/&#13;/g, "\n");

const extractPptxText = async (buffer) => {
  try {
    const zip = await JSZip.loadAsync(buffer);
    const slidePaths = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    if (!slidePaths.length) {
      const error = new Error("No slides found in PPTX file.");
      error.status = 400;
      throw error;
    }

    const allTexts = [];

    for (const slidePath of slidePaths) {
      const xml = await zip.file(slidePath).async("string");
      const textMatches = [...xml.matchAll(/<a:t>(.*?)<\/a:t>/gsi)];
      const slideText = textMatches
        .map((match) => decodeXmlEntities((match[1] || "").trim()))
        .filter(Boolean)
        .join("\n")
        .trim();

      if (slideText) {
        allTexts.push(slideText);
      }
    }

    return allTexts.join("\n\n").trim();
  } catch (error) {
    if (error.status) throw error;
    const parsingError = new Error("Failed to parse PPTX file.");
    parsingError.status = 400;
    throw parsingError;
  }
};

const extractText = async (file) => {
  if (!file) return "";

  if (file.mimetype === "application/pdf") {
    try {
      const parsed = await runWithPdfWarningsFiltered(() => pdfParse(file.buffer));
      return (parsed.text || "").trim();
    } catch (error) {
      const message = (error?.message || "").toLowerCase();
      const invalidPdf = message.includes("invalid pdf") || message.includes("invalidpdfexception");
      const parsingError = new Error(
        invalidPdf ? "The uploaded PDF is invalid or corrupted. Please upload a different file." : "Failed to parse PDF file."
      );
      parsingError.status = 400;
      throw parsingError;
    }
  }

  if (file.mimetype === "text/plain") {
    return file.buffer.toString("utf-8").trim();
  }

  if (file.mimetype === "application/vnd.openxmlformats-officedocument.presentationml.presentation") {
    return extractPptxText(file.buffer);
  }

  throw new Error("Unsupported file type");
};

module.exports = { extractText };
