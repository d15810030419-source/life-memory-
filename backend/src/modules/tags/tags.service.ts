import { Response } from 'express';
import { prisma } from '../../db';
import { AuthRequest } from '../../types/express';
import { createTagSchema } from './tags.dto';
import { AppError } from '../../middleware/errorHandler';

export const getTags = async (req: AuthRequest, res: Response) => {
  const tags = await prisma.tag.findMany({
    where: { userId: req.userId },
    include: {
      _count: { select: { memories: true } },
    },
    orderBy: { name: 'asc' },
  });

  res.json({
    success: true,
    data: {
      tags: tags.map(t => ({
        id: t.id,
        name: t.name,
        color: t.color,
        memoryCount: t._count.memories,
      })),
    },
  });
};

export const createTag = async (req: AuthRequest, res: Response) => {
  const parsed = createTagSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0].message, 400);
  }

  const { name, color } = parsed.data;

  const existing = await prisma.tag.findUnique({
    where: { userId_name: { userId: req.userId!, name } },
  });

  if (existing) {
    throw new AppError('Tag already exists', 400);
  }

  const tag = await prisma.tag.create({
    data: {
      userId: req.userId!,
      name,
      color,
    },
  });

  res.status(201).json({
    success: true,
    data: tag,
  });
};

export const deleteTag = async (req: AuthRequest, res: Response) => {
  const params = req.params as { id?: string };

  const existing = await prisma.tag.findFirst({
    where: { id: params.id, userId: req.userId },
  });

  if (!existing) {
    throw new AppError('Tag not found', 404);
  }

  await prisma.tag.delete({ where: { id: params.id } });

  res.json({
    success: true,
    message: 'Tag deleted successfully',
  });
};
