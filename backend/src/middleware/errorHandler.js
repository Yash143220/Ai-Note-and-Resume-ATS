const notFound = (_req, res) => {
  res.status(404).json({ message: "Route not found" });
};

const errorHandler = (err, _req, res, _next) => {
  const status = err.status || (err.name === "MulterError" ? 400 : 500);
  const message =
    err.message || (err.name === "MulterError" ? "Invalid file upload request" : "Internal server error");
  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };
