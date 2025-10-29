import { Router } from 'express';
import { authController } from './auth';
import { projectController } from './project';
import { renderController } from './render';
import { uploadController } from './upload';
import { corsProxy, uploadProxy } from '../middleware/corsProxy';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// CORS Proxy routes for B2 file access
router.get('/proxy/file/:key(*)', corsProxy);
router.get('/proxy/upload/:key(*)', uploadProxy);
router.put('/proxy/upload/:key(*)', uploadProxy);
router.options('/proxy/file/:key(*)', corsProxy);
router.options('/proxy/upload/:key(*)', uploadProxy);

// Auth routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/auth/refresh', authController.refreshToken);
router.get('/auth/profile', authController.getProfile);

// Upload routes
router.post('/upload-url', uploadController.generateUploadUrl);
router.post('/upload/confirm', uploadController.confirmUpload);

// Project routes
router.post('/projects', projectController.createProject);
router.get('/projects', projectController.getProjects);
router.get('/projects/:id', projectController.getProject);
router.put('/projects/:id', projectController.updateProject);
router.delete('/projects/:id', projectController.deleteProject);

// Render routes
router.post('/projects/:projectId/render', renderController.createRender);
router.get('/renders', renderController.getRenders);
router.get('/renders/:id', renderController.getRender);
router.get('/renders/:id/status', renderController.getRenderStatus);
router.get('/renders/:id/download', renderController.getRenderDownload);
router.post('/renders/:id/cancel', renderController.cancelRender);

export { router };
