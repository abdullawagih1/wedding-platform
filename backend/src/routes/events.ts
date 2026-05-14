import { Router } from 'express';
import { requireAuth } from '../controllers/authController';
import * as eventController from '../controllers/eventController';

const router = Router();

router.use(requireAuth);

router.get('/', eventController.listEvents);
router.post('/', eventController.createEvent);
router.get('/:slug', eventController.getEvent);
router.patch('/:slug', eventController.updateEvent);

export default router;
