import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import * as renderController from '../controllers/renderController';

const router = Router();

// All render routes require authentication
router.use(authenticateToken);

router.post('/:projectId/render', renderController.createRender);
router.get('/', renderController.getRenders);
router.get('/:id', renderController.getRender);
router.get('/:id/status', renderController.getRenderStatus);
router.get('/:id/download', renderController.getRenderDownload);
router.post('/:id/cancel', renderController.cancelRender);

export { router as renderController };
