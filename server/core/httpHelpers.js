/**
 * Centralized Express route wrapper and standardized JSON helpers.
 */

export function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function sendOk(res, data, meta = undefined, status = 200) {
  const payload = { ok: true, data };
  if (meta) payload.meta = meta;
  return res.status(status).json(payload);
}

/**
 * Simple sliding-window in-memory rate limiter for public form endpoints.
 */
export function createRateLimiter({ windowMs = 60_000, max = 30 } = {}) {
  const hits = new Map();
  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'local';
    const now = Date.now();
    const entry = hits.get(key);
    if (!entry || now > entry.resetAt) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    entry.count += 1;
    if (entry.count > max) {
      return res.status(429).json({
        ok: false,
        error: 'Too many requests. Please wait a minute before trying again.',
      });
    }
    next();
  };
}
