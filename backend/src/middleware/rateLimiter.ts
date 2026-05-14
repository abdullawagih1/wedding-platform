import rateLimit from 'express-rate-limit';

const createLimiter = (windowMs: number, max: number, message: string) =>
  rateLimit({
    windowMs,
    max,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
  });

export const rateLimiter = {
  // General API calls: 200/15min per IP
  general: createLimiter(15 * 60 * 1000, 200, 'Too many requests, please try again later.'),

  // RSVP: 5 per guest per hour (prevent spam)
  rsvp: createLimiter(60 * 60 * 1000, 5, 'RSVP submission limit reached.'),

  // Auth: 10/hour
  auth: createLimiter(60 * 60 * 1000, 10, 'Too many auth attempts.'),

  // Tracking events: 500/15min (high frequency)
  tracking: createLimiter(15 * 60 * 1000, 500, 'Tracking rate limit exceeded.'),

  // AI generation: 20/hour (expensive)
  ai: createLimiter(60 * 60 * 1000, 20, 'AI generation limit reached.'),
};
