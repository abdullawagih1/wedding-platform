import { Router } from 'express';
import { body } from 'express-validator';
import { rateLimiter } from '../middleware/rateLimiter';
import { validate } from '../middleware/validate';
import * as authController from '../controllers/authController';

const router = Router();

router.post('/register',
  rateLimiter.auth,
  [body('email').isEmail(), body('password').isLength({ min: 8 })],
  validate,
  authController.register
);

router.post('/login',
  rateLimiter.auth,
  [body('email').isEmail(), body('password').notEmpty()],
  validate,
  authController.login
);

export default router;
