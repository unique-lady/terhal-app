// Catches anything thrown/rejected in route handlers that wasn't already
// handled locally, so the API always returns JSON instead of crashing or
// leaking a stack trace to the client.
export function errorHandler(err, req, res, next) {
  console.error("[unhandled error]", err);
  res.status(500).json({ error: "Something went wrong on our end." });
}

export function notFoundHandler(req, res) {
  res.status(404).json({ error: `No route matches ${req.method} ${req.originalUrl}` });
}
