import { Response } from 'express';
import { prisma } from '../lib/prisma';
import { AuthenticatedRequest } from '../middleware/auth';
import { CreateRenderRequest } from '../types';
import { addRenderJob } from '../jobs/queue';
import { generatePresignedUploadUrl, getSignedDownloadUrl } from '../services/storage';

export async function createRender(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { projectId } = req.params;
    const {
      compositionId,
      fps = 30,
      width = 1080,
      height = 1920,
      quality = 100,
      scale = 1.0
    }: CreateRenderRequest = req.body;

    // Verify project exists and belongs to user
    const project = await prisma.project.findFirst({
      where: {
        id: projectId,
        ownerId: req.user.id
      }
    });

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Create render record
    const render = await prisma.render.create({
      data: {
        projectId,
        compositionId,
        fps,
        width,
        height,
        quality,
        scale,
        ownerId: req.user.id,
        status: 'PENDING'
      }
    });

    // Add job to queue
    const job = await addRenderJob({
      renderId: render.id,
      projectId,
      compositionId,
      fps,
      width,
      height,
      quality,
      scale,
      userId: req.user.id
    });

    // Update render with job ID
    await prisma.render.update({
      where: { id: render.id },
      data: { jobId: job.id }
    });

    res.status(201).json({
      render: {
        ...render,
        jobId: job.id
      }
    });
  } catch (error) {
    console.error('Create render error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getRender(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { id } = req.params;

    const render = await prisma.render.findFirst({
      where: {
        id,
        ownerId: req.user.id
      },
      include: {
        project: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });

    if (!render) {
      return res.status(404).json({ error: 'Render not found' });
    }

    res.json(render);
  } catch (error) {
    console.error('Get render error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getRenders(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [renders, total] = await Promise.all([
      prisma.render.findMany({
        where: { ownerId: req.user.id },
        include: {
          project: {
            select: {
              id: true,
              name: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.render.count({
        where: { ownerId: req.user.id }
      })
    ]);

    res.json({
      renders,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get renders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getRenderStatus(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { id } = req.params;

    const render = await prisma.render.findFirst({
      where: {
        id,
        ownerId: req.user.id
      },
      select: {
        id: true,
        status: true,
        progress: true,
        error: true,
        resultUrl: true,
        createdAt: true,
        completedAt: true
      }
    });

    if (!render) {
      return res.status(404).json({ error: 'Render not found' });
    }

    res.json(render);
  } catch (error) {
    console.error('Get render status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getRenderDownload(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { id } = req.params;

    const render = await prisma.render.findFirst({
      where: {
        id,
        ownerId: req.user.id,
        status: 'COMPLETED'
      }
    });

    if (!render) {
      return res.status(404).json({ error: 'Render not found or not completed' });
    }

    if (!render.resultKey) {
      return res.status(404).json({ error: 'Render result not available' });
    }

    // Generate signed download URL
    const downloadUrl = await getSignedDownloadUrl(render.resultKey, 60 * 60); // 1 hour

    res.json({ downloadUrl });
  } catch (error) {
    console.error('Get render download error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function cancelRender(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'User not authenticated' });
    }

    const { id } = req.params;

    const render = await prisma.render.findFirst({
      where: {
        id,
        ownerId: req.user.id,
        status: { in: ['PENDING', 'PROCESSING'] }
      }
    });

    if (!render) {
      return res.status(404).json({ error: 'Render not found or cannot be cancelled' });
    }

    // Update render status
    await prisma.render.update({
      where: { id },
      data: { status: 'CANCELLED' }
    });

    res.json({ message: 'Render cancelled successfully' });
  } catch (error) {
    console.error('Cancel render error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
