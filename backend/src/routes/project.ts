import { Router } from 'express';
import { authenticateToken } from '../middleware/auth';
import * as projectController from '../controllers/projectController';

const router = Router();

// All project routes require authentication
router.use(authenticateToken);

router.post('/', projectController.createProject);
router.get('/', projectController.getProjects);
router.get('/:id', projectController.getProject);
router.put('/:id', projectController.updateProject);
router.delete('/:id', projectController.deleteProject);

export { router as projectController };
