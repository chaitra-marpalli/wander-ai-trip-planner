// Runs when a request doesn't match any route above it. Express
// middleware run in the order they're registered in app.js, so this
// only fires if nothing else handled the request first.
export function notFound(req, res) {
  res.status(404).json({
    error: true,
    code: "NOT_FOUND",
    message: `Route ${req.method} ${req.originalUrl} does not exist`,
  });
}
