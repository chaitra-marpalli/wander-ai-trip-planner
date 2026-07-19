// Express recognizes this as ERROR-HANDLING middleware specifically
// because it declares 4 parameters (err, req, res, next) instead of 3.
// It must be registered LAST, after every route. It's the final safety
// net: if a route handler throws something that wasn't already caught
// (e.g. a bug, not an expected Gemini/validation error), this responds
// with a safe generic message instead of the server crashing or the
// request hanging forever.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error("[Unhandled Error]", err);

  res.status(500).json({
    error: true,
    code: "SERVER_ERROR",
    message: "An unexpected server error occurred.",
  });
}
