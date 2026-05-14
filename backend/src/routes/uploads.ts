import { Router } from 'express';
import multer from 'multer';
import { v2 as cloudinary } from 'cloudinary';
import { requireAuth } from '../controllers/authController';
import { prisma } from '../utils/prisma';
import { AppError } from '../middleware/errorHandler';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

const router = Router();
router.use(requireAuth);

router.post('/memory', upload.single('image'), async (req, res, next) => {
  try {
    const user = (req as any).user;
    const { eventSlug, caption, icon, order } = req.body;

    const event = await prisma.event.findUnique({ where: { slug: eventSlug } });
    if (!event) throw new AppError('Event not found', 404);
    if (event.ownerEmail !== user.email) throw new AppError('Forbidden', 403);

    let imageUrl: string | undefined;

    if (req.file) {
      const b64 = req.file.buffer.toString('base64');
      const dataUri = `data:${req.file.mimetype};base64,${b64}`;
      const result = await cloudinary.uploader.upload(dataUri, {
        folder: `wedding-platform/${event.slug}`,
      });
      imageUrl = result.secure_url;
    }

    const memory = await prisma.memory.create({
      data: {
        eventId: event.id,
        caption,
        imageUrl,
        icon: icon ?? '✨',
        order: parseInt(order ?? '0'),
      },
    });

    res.status(201).json({ memory });
  } catch (err) {
    next(err);
  }
});

export default router;
