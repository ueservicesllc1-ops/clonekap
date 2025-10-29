import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import * as uploadController from '../controllers/uploadController';

const router = Router();

// All upload routes require authentication
router.use(authenticateToken);

router.post('/url', uploadController.generateUploadUrl);
router.post('/confirm', uploadController.confirmUpload);

export { router as uploadController };
