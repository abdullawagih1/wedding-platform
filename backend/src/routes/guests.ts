import { Router } from 'express';
import { requireAuth } from '../controllers/authController';
import * as guestController from '../controllers/guestController';

const router = Router();

router.use(requireAuth);

router.get('/event/:slug', guestController.listGuests);
router.post('/', guestController.addGuest);
router.post('/bulk', guestController.bulkImportGuests);

export default router;
