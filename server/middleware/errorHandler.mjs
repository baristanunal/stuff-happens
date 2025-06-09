export function errorHandler(err, req, res, next) {
  console.error(`[ERROR] ${err.stack}`);

  res.status(err.status || 500).json({
    status: "error",
    message: err.message || "Internal Server Error",
    timestamp: new Date().toISOString(),
  });
}
