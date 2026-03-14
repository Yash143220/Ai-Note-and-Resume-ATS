const { v2: cloudinary } = require("cloudinary");

const ensureCloudinaryConfigured = () => {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials are missing (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET)");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret
  });
};

const sanitizeBaseName = (value) =>
  String(value || "file")
    .replace(/\.[^/.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 120);

const uploadFileToStorage = async (file, userId) => {
  if (!file) return { url: null, key: null };

  ensureCloudinaryConfigured();

  const folder = process.env.CLOUDINARY_FOLDER || "scholarnox/materials";
  const publicId = `${String(userId || "guest")}-${Date.now()}-${sanitizeBaseName(file.originalname)}`;

  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        resource_type: "raw",
        overwrite: false
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(file.buffer);
  });

  return {
    url: uploadResult.secure_url,
    key: uploadResult.public_id
  };
};

const deleteFileFromStorage = async (storageKey) => {
  if (!storageKey) return;
  ensureCloudinaryConfigured();
  await cloudinary.uploader.destroy(storageKey, { resource_type: "raw" });
};

module.exports = { uploadFileToStorage, deleteFileFromStorage };
