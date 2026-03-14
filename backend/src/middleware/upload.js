const multer = require("multer");

const isVercel = process.env.VERCEL === "1";
const maxUploadBytes = isVercel ? 4 * 1024 * 1024 : 10 * 1024 * 1024;

const allowedMimeTypes = [
  "application/pdf",
  "text/plain",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation"
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxUploadBytes },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error("Only PDF, TXT, and PPTX files are supported"));
    }
    cb(null, true);
  }
});

module.exports = upload;
