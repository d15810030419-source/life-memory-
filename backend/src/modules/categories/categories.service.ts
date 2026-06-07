import { Response } from 'express';
import { prisma } from '../../db';
import { AuthRequest } from '../../types/express';
import { createCategorySchema, updateCategorySchema } from './categories.dto';
import { AppError } from '../../middleware/errorHandler';

export const getCategories = async (req: AuthRequest, res: Response) => {
  const categories = await prisma.category.findMany({
    where: {
      OR: [
        { userId: req.userId },
        { userId: null },
      ],
    },
    include: {
      _count: { select: { memories: true } },
      children: {
        include: {
          _count: { select: { memories: true } },
        },
      },
    },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  });

  const buildTree = (cats: typeof categories, parentId: string | null = null): any[] => {
    return cats
      .filter(c => c.parentId === parentId)
      .map(c => ({
        id: c.id,
        name: c.name,
        description: c.description,
        color: c.color,
        icon: c.icon,
        parentId: c.parentId,
        level: c.level,
        memoryCount: c._count.memories,
        children: buildTree(cats, c.id),
      }));
  };

  res.json({
    success: true,
    data: {
      categories: buildTree(categories),
    },
  });
};

export const createCategory = async (req: AuthRequest, res: Response) => {
  const parsed = createCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0].message, 400);
  }

  const { name, description, color, icon, parentId } = parsed.data;

  let level = 0;
  if (parentId) {
    const parent = await prisma.category.findUnique({ where: { id: parentId } });
    if (!parent) {
      throw new AppError('Parent category not found', 404);
    }
    level = parent.level + 1;
  }

  const category = await prisma.category.create({
    data: {
      userId: req.userId,
      name,
      description,
      color,
      icon,
      parentId,
      level,
    },
  });

  res.status(201).json({
    success: true,
    data: category,
  });
};

export const updateCategory = async (req: AuthRequest, res: Response) => {
  const params = req.params as { id?: string };
  const parsed = updateCategorySchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(parsed.error.errors[0].message, 400);
  }

  const existing = await prisma.category.findFirst({
    where: { id: params.id, userId: req.userId },
  });

  if (!existing) {
    throw new AppError('Category not found', 404);
  }

  const category = await prisma.category.update({
    where: { id: params.id },
    data: parsed.data,
  });

  res.json({
    success: true,
    data: category,
  });
};

export const deleteCategory = async (req: AuthRequest, res: Response) => {
  const params = req.params as { id?: string };

  const existing = await prisma.category.findFirst({
    where: { id: params.id, userId: req.userId },
  });

  if (!existing) {
    throw new AppError('Category not found', 404);
  }

  await prisma.category.delete({ where: { id: params.id } });

  res.json({
    success: true,
    message: 'Category deleted successfully',
  });
};
